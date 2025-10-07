# 🐻 UCLA Solitaire - Go Bruins!

A polished, fully functional Klondike solitaire web game celebrating UCLA spirit. Built as a gift for UCLA students and alumni, featuring UCLA's iconic blue and gold colors.

![UCLA Solitaire](https://img.shields.io/badge/UCLA-Go%20Bruins!-2D68C4?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDIxQzE2Ljk3MDYgMjEgMjEgMTYuOTcwNiAyMSAxMkMyMSA3LjAyOTQ0IDE2Ljk3MDYgMyAxMiAzQzcuMDI5NDQgMyAzIDcuMDI5NDQgMyAxMkMzIDE2Ljk3MDYgNy4wMjk0NCAyMSAxMiAyMVoiIHN0cm9rZT0iI0ZGQjgxQyIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+)

## ✨ Features

### Core Gameplay
- **Classic Klondike Solitaire**: Standard rules with 7 tableau piles, 4 foundation piles, stock and waste
- **Smooth Drag & Drop**: Intuitive card movement with visual feedback
- **Double-Click Auto-Move**: Quick card placement to foundations
- **Click Stock to Draw**: Draw 3 cards at a time, click again to reset
- **Win Detection**: Automatic celebration when all cards are sorted

### UCLA Theming
- **UCLA Blue (#2D68C4)**: Primary color throughout the interface
- **UCLA Gold (#FFB81C)**: Accent color for highlights and CTAs
- **Branded Card Backs**: Custom UCLA-themed card designs
- **Victory Celebration**: UCLA-spirited win modal with "Go Bruins!" message

### Game Features
- **Move Counter**: Track your efficiency
- **Timer**: See how fast you can win
- **Undo System**: Undo up to 50 moves (Ctrl/Cmd+Z or button)
- **Auto-Save**: Game state persists across browser sessions
- **Mobile Responsive**: Optimized for phones, tablets, and desktop

### Technical Highlights
- **No Build Process**: Pure vanilla JavaScript, runs instantly
- **Touch Optimized**: Full mobile gesture support
- **60fps Animations**: Smooth CSS-based transitions
- **LocalStorage Persistence**: Resume games after closing browser
- **Keyboard Shortcuts**: Undo with Ctrl+Z / Cmd+Z

## 🚀 Quick Start

### Option 1: Direct Play (Simplest)
1. Download or clone this repository
2. Open `index.html` in any modern web browser
3. Start playing immediately!

### Option 2: Local Web Server
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx serve

# Using PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000` in your browser.

### Option 3: GitHub Pages (Share with Others)
1. Fork this repository
2. Go to repository Settings → Pages
3. Select main branch as source
4. Your game will be live at `https://yourusername.github.io/ucla-solitaire/`

## 🎮 How to Play

### Objective
Move all 52 cards to the four foundation piles, sorted by suit from Ace to King.

### Rules
1. **Tableau Moves**: Cards stack in descending order, alternating colors (red on black, black on red)
2. **Foundation Moves**: Build up by suit starting with Ace (A→2→3...→K)
3. **King Spaces**: Only Kings can fill empty tableau columns
4. **Stock Pile**: Click to draw 3 cards, cycle through waste pile

### Controls
- **Drag & Drop**: Click and drag cards to move them
- **Double-Click**: Auto-move card to foundation (if valid)
- **Click Stock**: Draw cards from deck
- **Undo Button**: Revert last move (or press Ctrl+Z / Cmd+Z)
- **New Game**: Start fresh game

### Tips
- Expose face-down cards in tableau as priority
- Build foundations evenly to maintain options
- Use undo strategically to explore different paths
- Kings are valuable for creating empty spaces

## 📁 Project Structure

```
ucla-solitaire/
├── index.html              # Main game HTML
├── css/
│   └── styles.css          # UCLA theming and responsive design
├── js/
│   ├── game.js             # Core game logic and rules engine
│   ├── ui.js               # DOM rendering and animations
│   ├── dragdrop.js         # Mouse and touch interaction handlers
│   └── storage.js          # LocalStorage persistence
├── assets/
│   └── sounds/             # (Optional) Sound effects folder
└── README.md               # This file
```

## 🛠️ Technologies Used

- **HTML5**: Semantic structure, modern viewport setup
- **CSS3**:
  - CSS Grid & Flexbox for responsive layout
  - CSS Custom Properties for theming
  - CSS Transforms & Transitions for 60fps animations
  - Mobile-first responsive breakpoints
- **Vanilla JavaScript (ES6+)**:
  - Modular architecture with separated concerns
  - Fisher-Yates shuffle algorithm
  - Command pattern for undo functionality
  - Event delegation for performance
- **LocalStorage API**: Game state persistence
- **Touch Events API**: Mobile gesture support

## 🎨 UCLA Theming Notes

### Color Palette
```css
--ucla-blue: #2D68C4        /* Primary brand color */
--ucla-dark-blue: #1e4a8a   /* Darker shade for depth */
--ucla-gold: #FFB81C        /* Accent/CTA color */
--ucla-light-gold: #ffd666  /* Hover states */
```

### Design Elements
- **Card Backs**: UCLA blue gradient with gold border and "UCLA" text
- **Background**: Blue gradient evoking UCLA campus sky
- **Buttons**: Gold primary buttons, translucent secondary buttons
- **Win Modal**: UCLA-branded celebration with "Go Bruins!" message
- **Typography**: System fonts for fast loading, clean modern style

### Customization
To customize colors, edit CSS custom properties in `css/styles.css`:
```css
:root {
    --ucla-blue: #YourColor;
    --ucla-gold: #YourColor;
}
```

## 🔧 Development

### Adding Features
The modular architecture makes it easy to extend:

**Add Sound Effects:**
```javascript
// In dragdrop.js performDrop()
const moveSound = new Audio('assets/sounds/move.mp3');
moveSound.play();
```

**Add Statistics:**
```javascript
// In storage.js - already has getStats() and updateStats()
// Just add UI display in ui.js
```

**Add Hint System:**
```javascript
// In game.js - getHint() already implemented
// Wire up UI button to Game.getHint() and UI.showHint()
```

### Browser Compatibility
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile Safari (iOS 14+)
- Chrome Mobile

### Performance Optimization
- Cards use CSS transforms for GPU acceleration
- Event delegation reduces listener count
- LocalStorage limited to 50 move history
- Debounced timer updates (1 second interval)

## 📱 Mobile Experience

The game is fully optimized for mobile:
- Responsive card sizes (50px to 80px based on screen)
- Touch-optimized tap targets
- Double-tap to auto-move cards
- Prevents text selection and default gestures
- Optimized layouts for portrait and landscape

### Responsive Breakpoints
- **Desktop**: 1200px+ (80px cards, full spacing)
- **Tablet**: 768px-1199px (60px cards, medium spacing)
- **Mobile**: <768px (50px cards, compact spacing)

## 🐛 Known Issues & Future Enhancements

### Potential Future Features
- [ ] Sound effects with toggle
- [ ] Daily challenge mode
- [ ] Leaderboard (using existing stats system)
- [ ] Multiple solitaire variants (Spider, FreeCell)
- [ ] Accessibility improvements (ARIA labels, keyboard navigation)
- [ ] Hints/solve assistance
- [ ] Custom UCLA card face designs
- [ ] Share scores on social media

### Known Limitations
- No redo functionality (only undo)
- No animated card dealing on new game
- Stats tracked locally only (no cloud sync)

## 🤝 Contributing

This is a gift project for the UCLA community! Contributions welcome:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with ❤️ for UCLA Bruins everywhere
- Inspired by classic solitaire games and UCLA's vibrant spirit
- UCLA colors and branding used respectfully for community enjoyment

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check browser console for error messages
- Ensure JavaScript is enabled
- Try clearing browser cache/localStorage

---

## 🎓 For UCLA Students & Alumni

This game was created as a gift for the UCLA community. Whether you're procrastinating during finals week, taking a study break at Powell Library, or just missing campus, enjoy this little piece of Bruin spirit!

**Go Bruins! 🐻💙💛**

---

### Quick Commands Reference

**Play the game:**
```bash
# Just open index.html in browser, or:
python -m http.server 8000
```

**Deploy to web:**
```bash
# GitHub Pages - just push to GitHub and enable Pages in settings
# Or use any static hosting: Netlify, Vercel, etc.
```

**Customize:**
- Colors: Edit `css/styles.css` CSS variables
- Game rules: Edit `js/game.js` validation functions
- UI/Layout: Edit `index.html` and `css/styles.css`

Enjoy the game! 🎉
