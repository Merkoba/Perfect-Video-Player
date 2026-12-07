/*
  Demo page logic: load a local file or a URL into the main player.
  The players themselves are created automatically by perfect_player.js
  because the <video> elements have the data-perfect-player attribute.
  T: 1
*/

const App = {}

// Object URL of the currently loaded local file, revoked when replaced
App.object_url = ``

App.init = () => {
  App.setup_loader()
  App.setup_themes()
}

// Swap the source of the main video
App.load_source = (src, title = ``, size = 0) => {
  let video = document.querySelector(`#main_video`)
  video.removeAttribute(`poster`)

  if (title) {
    video.dataset.pvpTitle = title
  }
  else {
    delete video.dataset.pvpTitle
  }

  if (size > 0) {
    video.dataset.pvpSize = String(size)
  }
  else {
    delete video.dataset.pvpSize
  }

  // Free the previous local file once it's no longer the source
  if (App.object_url && (App.object_url !== src)) {
    URL.revokeObjectURL(App.object_url)
    App.object_url = ``
  }

  video.src = src

  video.play().catch((err) => {
    console.error(`Demo: playback failed`, err)
  })
}

App.setup_loader = () => {
  document.querySelector(`#file_input`).addEventListener(`change`, (e) => {
    let file = e.target.files[0]

    if (file) {
      let url = URL.createObjectURL(file)
      App.load_source(url, file.name, file.size)
      App.object_url = url
    }
  })

  document.querySelector(`#url_input`).addEventListener(`keydown`, (e) => {
    let url = e.target.value.trim()

    if ((e.key === `Enter`) && url) {
      App.load_source(url)
    }
  })
}

// One button per built-in theme (plus auto), switching the main player live
App.setup_themes = () => {
  let container = document.querySelector(`#themes`)
  let player = PerfectPlayer.get(`#main_video`)

  for (let name of [`auto`, ...PerfectPlayer.themes]) {
    let button = document.createElement(`button`)
    button.type = `button`
    button.className = `demo_button`
    button.textContent = name
    button.classList.toggle(`active`, name === player.options.theme)

    button.addEventListener(`click`, () => {
      player.set_theme(name)

      for (let other of container.querySelectorAll(`button`)) {
        other.classList.toggle(`active`, other === button)
      }
    })

    container.append(button)
  }
}

window.onload = () => {
  App.init()
}
