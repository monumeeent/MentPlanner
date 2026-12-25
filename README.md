<div align="center">

<img src="./assets/banner.svg" alt="MentPlanner — Day Planner Pro Banner" width="100%" />

<br />

<a href="https://git.io/typing-svg">
  <img src="https://readme-typing-svg.demolab.com?font=Inter&weight=600&size=20&duration=3200&pause=1000&color=8FB0FF&center=true&vCenter=true&width=640&lines=Drag-and-drop+daily+timeline+%26+24h+clock+dial;Month+%26+Week+calendar+with+slide-over+drawers;Compact+day-by-day+diary+%26+30-day+mood+curve;Customizable+habits%2C+budgets%2C+goals+%26+focus+timer" alt="Typing SVG" />
</a>

<p>
  <img src="https://img.shields.io/badge/React-19-5f78ff?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Storage-LocalStorage_%2B_JSON-22b883?style=for-the-badge" alt="LocalStorage" />
</p>

</div>

---

## ✨ What's Inside

**MentPlanner** is a local-first personal day planner designed with editorial serif headings (`Instrument Serif`), crisp sans-serif UI (`Inter`), illustrated SVG sky banners, and zero-backend `localStorage` persistence with single-file JSON backup/restore.

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🏠 Today & Movable Timeline</h3>
      <ul>
        <li><b>Dynamic Hero & 24h Dial</b> — Live clock, weather/sky switcher (<code>Dawn</code>, <code>Day</code>, <code>Dusk</code>, <code>Night</code>), natural-language Quick Add, and <b>Close the day</b> postcard modal.</li>
        <li><b>Drag-and-Drop Timeline</b> — Move blocks across <b>Morning / Afternoon / Evening</b> in 15-minute increments, click empty slots to add blocks, or edit via the gradient slide-over drawer (<code>STARTS</code>, <code>ENDS</code>, <code>WHERE</code> suggestions, <code>CHECKLIST</code>, <code>Can move</code> lock).</li>
        <li><b>Focus Timer & Tasks</b> — 25m sprint / 50m deep ring countdown, Top Three starring, and <b>Plan my day</b> / <b>Running late</b> auto-shifter.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>📅 Calendar & Slide-Over Drawers</h3>
      <ul>
        <li><b>Month Grid</b> — Click any date to open a blurred slide-over drawer to add, edit, mark done, or delete events, or pull in undated tasks.</li>
        <li><b>Week Timegrid</b> — Full <code>07:00–22:00</code> hourly grid with an <b>All day</b> checklist row and category filter legend.</li>
        <li><b>Custom Habits & Money</b> — Click any habit in <b>Customize</b> mode to edit its name, target, and color; set custom daily & monthly budgets and savings jars.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📖 Diary-Style Journal</h3>
      <ul>
        <li><b>Same-Date Grouping</b> — Entries written on the same date automatically append under a single compact diary day card.</li>
        <li><b>Per-Day Gratitude & Mood</b> — Navigate day-by-day with <b>Three good things</b>, writing prompts, <code>#tag</code> filters, search, and a 30-day Mood SVG chart.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🌿 Switchable 5-in-1 Persona Slot</h3>
      <ul>
        <li>Switch the 5th sidebar slot anytime between <b>Garden</b>, <b>Yoga</b>, <b>Athlete</b>, <b>Student</b>, and <b>Traveller</b>.</li>
        <li>Includes dedicated <b>Plans</b> (Mountain trail goals, Trips, This week, Review), <b>Health</b>, <b>Family</b>, <b>Library</b>, <b>Assistant / Notes</b> panel, and <b>Account</b> JSON backup/restore.</li>
      </ul>
    </td>
  </tr>
</table>

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `N` | Open **Quick add** modal from anywhere |
| `Ctrl + K` / `Cmd + K` | Open **Command bar** to jump to any page or add a task |
| `Esc` | Close active modal or slide-over drawer |

---

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/monumeeent/MentPlanner.git
cd MentPlanner

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open **`http://localhost:5173`** in your browser. All data is stored locally in `localStorage` (`dpp-pro-v2`), and you can export or restore a full JSON backup anytime from **Account → Your data**.
