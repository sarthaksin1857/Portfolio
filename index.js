// ---
const hamMenuBtn = document.querySelector('.header__main-ham-menu-cont')
const smallMenu = document.querySelector('.header__sm-menu')
const headerHamMenuBtn = document.querySelector('.header__main-ham-menu')
const headerHamMenuCloseBtn = document.querySelector(
  '.header__main-ham-menu-close'
)
const headerSmallMenuLinks = document.querySelectorAll('.header__sm-menu-link')

if (hamMenuBtn) {
  hamMenuBtn.addEventListener('click', () => {
    if (smallMenu.classList.contains('header__sm-menu--active')) {
      smallMenu.classList.remove('header__sm-menu--active')
    } else {
      smallMenu.classList.add('header__sm-menu--active')
    }
    if (headerHamMenuBtn.classList.contains('d-none')) {
      headerHamMenuBtn.classList.remove('d-none')
      headerHamMenuCloseBtn.classList.add('d-none')
    } else {
      headerHamMenuBtn.classList.add('d-none')
      headerHamMenuCloseBtn.classList.remove('d-none')
    }
  })
}

for (let i = 0; i < headerSmallMenuLinks.length; i++) {
  headerSmallMenuLinks[i].addEventListener('click', () => {
    smallMenu.classList.remove('header__sm-menu--active')
    headerHamMenuBtn.classList.remove('d-none')
    headerHamMenuCloseBtn.classList.add('d-none')
  })
}

// ---
const headerLogoConatiner = document.querySelector('.header__logo-container')

headerLogoConatiner.addEventListener('click', () => {
  location.href = 'index.html'
})

// --- Scroll reveal animations ---
const revealEls = document.querySelectorAll('.reveal')
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('reveal--visible'))
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // subtle stagger for groups of cards revealed together
          const delay = Math.min(index * 90, 270)
          setTimeout(() => {
            entry.target.classList.add('reveal--visible')
          }, delay)
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  )

  revealEls.forEach((el) => revealObserver.observe(el))
}

// --- Count-up for impact stats ---
function animateCount(el) {
  const target = parseFloat(el.dataset.count)
  const duration = 1300
  const startTime = performance.now()
  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    el.textContent = Math.round(target * eased).toString()
    if (progress < 1) {
      requestAnimationFrame(tick)
    } else {
      el.textContent = target.toString()
    }
  }
  requestAnimationFrame(tick)
}

const countEls = document.querySelectorAll('[data-count]')

if (countEls.length) {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    // leave the final numbers rendered as-is
  } else {
    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.6 }
    )

    countEls.forEach((el) => {
      el.textContent = '0'
      countObserver.observe(el)
    })
  }
}

// --- Light / Dark theme toggle ---
const themeToggleBtn = document.querySelector('.theme-toggle')
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light'
    if (isLight) {
      document.documentElement.removeAttribute('data-theme')
      try {
        localStorage.setItem('theme', 'dark')
      } catch (e) {}
    } else {
      document.documentElement.setAttribute('data-theme', 'light')
      try {
        localStorage.setItem('theme', 'light')
      } catch (e) {}
    }
  })
}

// --- Subtle cursor spotlight on cards ---
if (!prefersReducedMotion) {
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`)
      card.style.setProperty('--my', `${e.clientY - rect.top}px`)
    })
  })
}

// --- Scroll progress bar + subtle hero parallax ---
const progressBar = document.querySelector('.scroll-progress')
const parallaxEls = document.querySelectorAll('[data-parallax]')

if (progressBar || (parallaxEls.length && !prefersReducedMotion)) {
  let ticking = false
  function onScroll() {
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      if (progressBar && docHeight > 0) {
        const pct = Math.min(Math.max(scrollTop / docHeight, 0), 1)
        progressBar.style.transform = `scaleX(${pct})`
      }
      if (!prefersReducedMotion && parallaxEls.length && window.innerWidth > 900) {
        const offset = Math.min(scrollTop * 0.08, 42)
        parallaxEls.forEach((el) => {
          el.style.setProperty('--parallax-y', `${offset}px`)
        })
      }
      ticking = false
    })
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}

// --- Scroll-spy active nav pill ---
const navLinks = document.querySelectorAll('.header__link[href*="#"]')
const observedSections = []
navLinks.forEach((link) => {
  const hash = link.getAttribute('href').split('#')[1]
  if (!hash) return
  const section = document.getElementById(hash)
  if (section) observedSections.push({ section, link })
})

if (observedSections.length && 'IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((l) => l.classList.remove('header__link--active'))
          const match = observedSections.find((s) => s.section === entry.target)
          if (match) match.link.classList.add('header__link--active')
        }
      })
    },
    { rootMargin: '-35% 0px -55% 0px' }
  )
  observedSections.forEach(({ section }) => navObserver.observe(section))
}

// --- Scroll-spy for deep-dive chapter sidebar (tableflow.html) ---
const chapterLinks = document.querySelectorAll('.deepdive-nav__link[href^="#"]')
const observedChapters = []
chapterLinks.forEach((link) => {
  const id = link.getAttribute('href').slice(1)
  const el = document.getElementById(id)
  if (el) observedChapters.push({ el, link })
})

if (observedChapters.length && 'IntersectionObserver' in window) {
  const chapterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          chapterLinks.forEach((l) =>
            l.classList.remove('deepdive-nav__link--active')
          )
          const match = observedChapters.find((c) => c.el === entry.target)
          if (match) match.link.classList.add('deepdive-nav__link--active')
        }
      })
    },
    { rootMargin: '-25% 0px -60% 0px' }
  )
  observedChapters.forEach(({ el }) => chapterObserver.observe(el))
}
