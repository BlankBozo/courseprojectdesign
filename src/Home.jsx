import { useEffect, useRef, useState } from 'react'
import './Home.css'

// Import all sprite images
import sprite1 from './assets/sprite_1.png'
import sprite2 from './assets/sprite_2.png'
import sprite3 from './assets/sprite_3.png'
import sprite4 from './assets/sprite_4.png'
import sprite5 from './assets/sprite_5.png'
import sprite6 from './assets/sprite_6.png'
import sprite7 from './assets/sprite_7.png'
import sprite8 from './assets/sprite_8.png'
import sprite9 from './assets/sprite_9.png'
import sprite10 from './assets/sprite_10.png'
import sprite11 from './assets/sprite_11.png'
import sprite12 from './assets/sprite_12.png'
import sprite13 from './assets/sprite_13.png'
import sprite14 from './assets/sprite_14.png'
import sprite15 from './assets/sprite_15.png'
import sprite16 from './assets/sprite_16.png'
import sprite17 from './assets/sprite_17.png'
import sprite18 from './assets/sprite_18.png'
import sprite19 from './assets/sprite_19.png'
import sprite20 from './assets/sprite_20.png'
import sprite21 from './assets/sprite_21.png'
import sprite22 from './assets/sprite_22.png'
import sprite23 from './assets/sprite_23.png'
import sprite24 from './assets/sprite_24.png'
import sprite25 from './assets/sprite_25.png'
import sprite26 from './assets/sprite_26.png'
import sprite27 from './assets/sprite_27.png'
import sprite28 from './assets/sprite_28.png'
import sprite29 from './assets/sprite_29.png'
import sprite30 from './assets/sprite_30.png'
import sprite31 from './assets/sprite_31.png'
import sprite32 from './assets/sprite_32.png'
import sprite33 from './assets/sprite_33.png'
import sprite34 from './assets/sprite_34.png'
import sprite35 from './assets/sprite_35.png'
import sprite36 from './assets/sprite_36.png'
import sprite37 from './assets/sprite_37.png'
import sprite38 from './assets/sprite_38.png'
import lineClearAudio from './assets/tetris-nes-four-line.mp3'

const allSprites = [
  sprite1, sprite2, sprite3, sprite4, sprite5, sprite6, sprite7, sprite8,
  sprite9, sprite10, sprite11, sprite12, sprite13, sprite14, sprite15, sprite16,
  sprite17, sprite18, sprite19, sprite20, sprite21, sprite22, sprite23, sprite24,
  sprite25, sprite26, sprite27, sprite28, sprite29, sprite30, sprite31, sprite32,
  sprite33, sprite34, sprite35, sprite36, sprite37, sprite38
]

function Home({ onHistory, onTutorial }) {
  const [spritePositions, setSpritePositions] = useState([])
  const mouseRef = useRef({ x: 50, y: 50, active: false })
  const audioRef = useRef(null)
  const [isNavigating, setIsNavigating] = useState(false)
  const [flickerActive, setFlickerActive] = useState(false)

  useEffect(() => {
    // Initialize sprites with random positions and velocities
    const SPRITE_SIZE = 60 // pixels
    const MIN_SPACING = 8 // percentage for initial placement
    
    const sprites = allSprites.map((sprite, index) => {
      // Random starting position
      const leftPercent = Math.random() * 100
      const topPercent = Math.random() * 100
      
      // Random velocity (much faster movement)
      const speed = 0.05 + Math.random() * 0.1 // 0.05-0.15% per frame
      const angle = Math.random() * Math.PI * 2
      const vx = Math.cos(angle) * speed
      const vy = Math.sin(angle) * speed
      
      // Random rotation speed
      const rotationSpeed = (Math.random() - 0.5) * 2 // -1 to 1 degrees per frame
      let rotation = Math.random() * 360
      
      return {
        src: sprite,
        x: leftPercent,
        y: topPercent,
        vx: vx,
        vy: vy,
        rotation: rotation,
        rotationSpeed: rotationSpeed,
        size: SPRITE_SIZE
      }
    })
    
    setSpritePositions(sprites)

    const handleMouseMove = (event) => {
      mouseRef.current = {
        x: (event.clientX / window.innerWidth) * 100,
        y: (event.clientY / window.innerHeight) * 100,
        active: true,
      }
    }

    const handleMouseLeave = () => {
      mouseRef.current = { ...mouseRef.current, active: false }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseleave', handleMouseLeave)
    
    // Animation loop
    let animationFrameId
    let lastTime = performance.now()
    
    const animate = (currentTime) => {
      const deltaTime = currentTime - lastTime
      lastTime = currentTime
      
      // Update sprite positions
      setSpritePositions(prevSprites => {
        const updatedSprites = prevSprites.map((sprite, index) => {
          let { x, y, vx, vy, rotation, rotationSpeed } = sprite
          
          // Update position
          x += vx
          y += vy
          
          // Boundary collision - bounce off edges (sprite is ~4% of screen)
          const spriteSizePercent = 4
          const minX = 0
          const maxX = 100 - spriteSizePercent
          const minY = 0
          const maxY = 100 - spriteSizePercent
          
          // Bounce off horizontal edges
          if (x < minX) {
            x = minX
            vx = -vx // Reverse horizontal velocity
          } else if (x > maxX) {
            x = maxX
            vx = -vx // Reverse horizontal velocity
          }
          
          // Bounce off vertical edges
          if (y < minY) {
            y = minY
            vy = -vy // Reverse vertical velocity
          } else if (y > maxY) {
            y = maxY
            vy = -vy // Reverse vertical velocity
          }
          
          // Update rotation
          rotation += rotationSpeed
          if (rotation >= 360) rotation -= 360
          if (rotation < 0) rotation += 360
          
          return { ...sprite, x, y, vx, vy, rotation }
        })
        
        // Apply continuous repulsion forces to maintain equal spacing
        const repulsionRadius = 15 // Distance at which repulsion starts
        const minDistance = 12 // Target minimum distance between sprites
        const repulsionStrength = 0.003 // Strength of repulsion force

        // Mouse repulsion to push pieces away from cursor
        const mouseRadius = 20
        const mouseStrength = 0.012
        const mouse = mouseRef.current
        
        // Calculate repulsion forces for each sprite
        const forces = updatedSprites.map(() => ({ fx: 0, fy: 0 }))
        const positionAdjustments = updatedSprites.map(() => ({ dx: 0, dy: 0 }))
        
        for (let i = 0; i < updatedSprites.length; i++) {
          for (let j = i + 1; j < updatedSprites.length; j++) {
            const sprite1 = updatedSprites[i]
            const sprite2 = updatedSprites[j]
            
            // Calculate distance and direction
            const dx = sprite1.x - sprite2.x
            const dy = sprite1.y - sprite2.y
            const distance = Math.sqrt(dx * dx + dy * dy)
            
            if (distance < repulsionRadius && distance > 0) {
              // Normalize direction
              const nx = dx / distance
              const ny = dy / distance
              
              // Calculate repulsion force (stronger when closer)
              const force = repulsionStrength * (repulsionRadius - distance) / repulsionRadius
              
              // Apply force to both sprites (opposite directions)
              forces[i].fx += nx * force
              forces[i].fy += ny * force
              forces[j].fx -= nx * force
              forces[j].fy -= ny * force
              
              // If too close, also push them apart directly
              if (distance < minDistance) {
                const pushDistance = (minDistance - distance) / 2
                positionAdjustments[i].dx += nx * pushDistance
                positionAdjustments[i].dy += ny * pushDistance
                positionAdjustments[j].dx -= nx * pushDistance
                positionAdjustments[j].dy -= ny * pushDistance
              }
            }
          }
        }
        
        // Apply forces to velocities and position adjustments
        const resultSprites = updatedSprites.map((sprite, index) => {
          const force = forces[index]
          const adjustment = positionAdjustments[index]
          // Mouse push
          if (mouse.active) {
            const dx = sprite.x - mouse.x
            const dy = sprite.y - mouse.y
            const distance = Math.sqrt(dx * dx + dy * dy)
            if (distance > 0 && distance < mouseRadius) {
              const nx = dx / distance
              const ny = dy / distance
              const mForce = mouseStrength * (mouseRadius - distance) / mouseRadius
              force.fx += nx * mForce
              force.fy += ny * mForce
            }
          }

          return {
            ...sprite,
            x: sprite.x + adjustment.dx,
            y: sprite.y + adjustment.dy,
            vx: sprite.vx + force.fx,
            vy: sprite.vy + force.fy
          }
        })
        
        return resultSprites
      })
      
      animationFrameId = requestAnimationFrame(animate)
    }
    
    animationFrameId = requestAnimationFrame(animate)
    
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  const handleNavClick = async (action) => {
    if (isNavigating) return
    setIsNavigating(true)
    setFlickerActive(true)
    const audio = audioRef.current
    try {
      if (audio) {
        audio.currentTime = 0
        await audio.play()
      }
    } catch (err) {
      // Ignore play errors (autoplay restrictions)
    }
    const delayMs = (audio?.duration ? audio.duration * 1000 : 0) + 1000
    setTimeout(() => {
      action()
      setIsNavigating(false)
      setFlickerActive(false)
    }, delayMs || 1000)
  }

  return (
    <div className="home-container">
      <audio ref={audioRef} src={lineClearAudio} preload="auto" />
      {flickerActive && <div className="flicker-overlay" aria-hidden="true" />}
      <div className="sprites-container">
        {spritePositions.map((sprite, index) => (
          <img
            key={index}
            src={sprite.src}
            alt={`Tetris piece ${index + 1}`}
            className="tetris-sprite"
            style={{
              left: `${sprite.x}%`,
              top: `${sprite.y}%`,
              transform: `rotate(${sprite.rotation}deg)`,
              transition: 'none', // Disable CSS transitions for smooth JavaScript animation
            }}
          />
        ))}
      </div>
      <div className="home-content">
        <h1 className="game-title">Tetris: From Zero To Max</h1>
        <div className="buttons-container">
          <button
            className="home-button tutorial-button"
            onClick={() => handleNavClick(onTutorial)}
            onMouseDown={() => navigator.vibrate?.(25)}
          >
            Tutorial
          </button>
          <button
            className="home-button history-button"
            onClick={() => handleNavClick(onHistory)}
            onMouseDown={() => navigator.vibrate?.(25)}
          >
            History
          </button>
        </div>
      </div>
    </div>
  )
}

export default Home
