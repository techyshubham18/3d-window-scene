
---

# 🖥️ Multiple Window 3D Scene

An interactive **Three.js** experience where every open browser window becomes a rotating 3D cube in a shared virtual space. Move, resize, or open new tabs/windows and watch the cubes react in real-time across your screen(s).

## ✨ Features

- Real-time multi-window synchronization using localStorage
- Each browser window visualized as a colorful rotating wireframe cube
- Smooth animations powered by Three.js (r124)
- Orthographic camera that follows your actual screen layout
- Dynamic cube positioning & sizing based on real window geometry
- Works across multiple tabs and browser windows
- Clean black aesthetic with HSL-colored cubes

## 🚀 Live Demo

Open `index-1.html` directly in your browser.  
**For the best experience**: Open multiple tabs or browser windows side-by-side.

## 📁 Structure

```
├── index-1.html       # Entry point (loads Three.js + main script)
├── main.js            # Three.js scene, cubes, animation loop
├── WindowManager.js   # Multi-window synchronization via localStorage
├── three.r124.min.js  # Three.js library (r124)
└── README.md
```

## 🛠️ Usage

No build step needed. Just clone and open:

```bash
git clone https://github.com/techyshubham18/3d-window-scene.git
cd 3d-window-scene
open index-1.html
```

**Pro tip**: Open the file in multiple browser windows/tabs to see the full synchronized 3D effect.

## 🙏 Credits

Developed and designed by **Shubham Dangi**  
📸 Instagram: [@shubhx_404error](https://www.instagram.com/shubhx_404error)

---
