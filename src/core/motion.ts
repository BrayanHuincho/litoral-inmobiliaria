import { useLayoutEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
let engine: Lenis | undefined
export function goTo(top: number) {
  if (engine)
    engine.scrollTo(top, {
      duration: 0.92,
      immediate: Math.abs(window.scrollY - top) > innerHeight * 1.65,
    })
  else window.scrollTo({ top, behavior: 'instant' })
}
export function useEditorialMotion() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({
        lerp: 0.13,
        wheelMultiplier: 0.94,
        anchors: false,
        prevent: (node) => node.tagName === 'DIALOG',
      })
      const navigate = (event: MouseEvent) => {
        if (
          event.defaultPrevented ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return
        const link =
          event.target instanceof Element
            ? event.target.closest<HTMLAnchorElement>('a[href^="#"]')
            : null
        if (!link?.hash) return
        const target = document.getElementById(link.hash.slice(1))
        if (!target) return
        event.preventDefault()
        const top = target.getBoundingClientRect().top + window.scrollY
        const cover = ['construccion', 'galeria', 'residencia'].includes(target.id)
          ? 0
          : document.querySelector('header')!.offsetHeight
        goTo(top - cover)
        if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      }
      document.addEventListener('click', navigate)
      engine = lenis
      lenis.on('scroll', ScrollTrigger.update)
      const advance = (seconds: number) => lenis.raf(seconds * 1000)
      gsap.ticker.add(advance)
      const resize = new ResizeObserver(() => ScrollTrigger.refresh())
      resize.observe(document.querySelector('main')!)
      const reveal = (trigger: string | Element, start = 'top 94%', end = 'top 47%') => ({
        trigger,
        start,
        end,
        scrub: 0.23,
      })
      gsap.fromTo(
        '.cover-story',
        { opacity: 1, yPercent: 0 },
        {
          yPercent: -32,
          opacity: 0,
          ease: 'none',
          scrollTrigger: reveal('#residencia', 'top top', '65% top'),
        },
      )
      gsap.fromTo(
        '.cover-picker',
        { opacity: 1, y: 0 },
        {
          y: 65,
          opacity: 0,
          ease: 'none',
          scrollTrigger: reveal('#residencia', 'top top', '48% top'),
        },
      )
      gsap.from('.studio .model', {
        xPercent: 9,
        scale: 0.79,
        opacity: 0,
        ease: 'power1.out',
        scrollTrigger: reveal('.journey', 'top 78%', 'top 4%'),
      })
      gsap.from('.writing', {
        xPercent: -24,
        opacity: 0,
        scrollTrigger: reveal('.journey', 'top 72%', 'top 5%'),
      })
      gsap.from('.blueprint', {
        scale: 0.82,
        rotation: -6,
        y: 100,
        opacity: 0,
        scrollTrigger: reveal('.blueprint', 'top bottom', 'top 45%'),
      })
      for (const selector of [
        '.plans > div:first-child',
        '.catalog > .row',
        '.filters',
        '.questions',
      ]) {
        gsap.from(selector + ' > *', {
          opacity: 0,
          y: 70,
          stagger: 0.16,
          ease: 'power2.out',
          scrollTrigger: reveal(selector, 'top 96%', 'top 38%'),
        })
      }
      gsap.from('.coast', { clipPath: 'inset(0% 45% 0% 0%)', scrollTrigger: reveal('.coast') })
      gsap.from('.listings', {
        y: 75,
        opacity: 0,
        scrollTrigger: reveal('.listings', 'top 96%', 'top 55%'),
      })
      return () => {
        document.removeEventListener('click', navigate)
        resize.disconnect()
        engine = undefined
        gsap.ticker.remove(advance)
        lenis.destroy()
      }
    })
    return () => media.revert()
  }, [])
}
