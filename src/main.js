import './style.css'

const menuBtn = document.getElementById('menuBtn')
const navPanel = document.getElementById('navPanel')
const dragItems = [...document.querySelectorAll('[data-drag-item]')]

menuBtn?.addEventListener('click', () => {
  const open = navPanel.classList.toggle('open')
  menuBtn.setAttribute('aria-expanded', String(open))
})

navPanel?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navPanel.classList.remove('open')
    menuBtn.setAttribute('aria-expanded', 'false')
  })
})

const revealItems = document.querySelectorAll('.reveal')
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (prefersReducedMotion) {
  revealItems.forEach((item) => item.classList.add('active'))
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('active')
      })
    },
    { threshold: 0.18 }
  )

  revealItems.forEach((item) => observer.observe(item))
}

function setupDrag(element) {
  const parent = element.parentElement
  if (!parent) return

  let dragging = false
  let startX = 0
  let startY = 0
  let offsetX = 0
  let offsetY = 0
  let currentX = 0
  let currentY = 0
  let rafId = 0
  let pointerX = 0.5
  let pointerY = 0.5
  let hovering = false

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

  const apply = () => {
    element.style.setProperty('--drag-x', `${currentX}px`)
    element.style.setProperty('--drag-y', `${currentY}px`)
  }

  const applyTilt = () => {
    if (!hovering || dragging || !element.hasAttribute('data-hero-card')) return
    const tiltX = (0.5 - pointerY) * 10
    const tiltY = (pointerX - 0.5) * 12
    element.style.setProperty('--tilt-x', `${tiltX}deg`)
    element.style.setProperty('--tilt-y', `${tiltY}deg`)
    element.style.setProperty('--shine-x', `${Math.round(pointerX * 100)}%`)
    element.style.setProperty('--shine-y', `${Math.round(pointerY * 100)}%`)
  }

  const animate = () => {
    if (!dragging && element.hasAttribute('data-hero-card')) {
      const t = performance.now() / 1000
      const driftX = Math.sin(t * 1.35) * 7
      const driftY = Math.cos(t * 1.1) * 6
      const tiltX = Math.sin(t * 0.8) * 3
      const tiltY = Math.cos(t * 0.9) * 4
      element.style.setProperty('--float-x', `${driftX}px`)
      element.style.setProperty('--float-y', `${driftY}px`)
      element.style.setProperty('--tilt-x', `${tiltX}deg`)
      element.style.setProperty('--tilt-y', `${tiltY}deg`)
      element.style.setProperty('--shine-x', `${58 + Math.sin(t * 0.6) * 12}%`)
      element.style.setProperty('--shine-y', `${26 + Math.cos(t * 0.7) * 10}%`)
    }
    rafId = requestAnimationFrame(animate)
  }

  const syncBounds = () => {
    const parentRect = parent.getBoundingClientRect()
    const rect = element.getBoundingClientRect()
    const maxX = Math.max(0, (parentRect.width - rect.width) / 2)
    const maxY = Math.max(0, (parentRect.height - rect.height) / 2)
    currentX = clamp(currentX, -maxX, maxX)
    currentY = clamp(currentY, -maxY, maxY)
    apply()
  }

  if (element.hasAttribute('data-hero-card')) {
    element.addEventListener('pointerenter', () => {
      hovering = true
    })

    element.addEventListener('pointermove', (event) => {
      const rect = element.getBoundingClientRect()
      pointerX = clamp((event.clientX - rect.left) / rect.width, 0, 1)
      pointerY = clamp((event.clientY - rect.top) / rect.height, 0, 1)
      applyTilt()
    })

    element.addEventListener('pointerleave', () => {
      hovering = false
      element.style.setProperty('--tilt-x', '0deg')
      element.style.setProperty('--tilt-y', '0deg')
    })

    rafId = requestAnimationFrame(animate)
  }

  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return
    dragging = true
    element.classList.add('dragging')
    element.setPointerCapture(event.pointerId)
    startX = event.clientX
    startY = event.clientY
    offsetX = currentX
    offsetY = currentY
  })

  element.addEventListener('pointermove', (event) => {
    if (!dragging) return
    const parentRect = parent.getBoundingClientRect()
    const rect = element.getBoundingClientRect()
    const maxX = Math.max(0, (parentRect.width - rect.width) / 2)
    const maxY = Math.max(0, (parentRect.height - rect.height) / 2)

    currentX = clamp(offsetX + (event.clientX - startX), -maxX, maxX)
    currentY = clamp(offsetY + (event.clientY - startY), -maxY, maxY)
    apply()
  })

  const endDrag = () => {
    dragging = false
    element.classList.remove('dragging')
  }

  element.addEventListener('pointerup', endDrag)
  element.addEventListener('pointercancel', endDrag)
  window.addEventListener('resize', syncBounds)
  syncBounds()
}

dragItems.forEach(setupDrag)
