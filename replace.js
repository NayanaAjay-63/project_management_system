const fs = require('fs');
const path = require('path');

const map = {
  "'#0D0D0D'": "'var(--brutal-input)'",
  "'#1A1A1A'": "'var(--brutal-card)'",
  "'#1A2A1A'": "'var(--brutal-card)'", // specific to badge
  "'#2A2A1A'": "'var(--brutal-card)'", // specific to badge
  "'#2A1A1A'": "'var(--brutal-card)'", // specific to badge
  "'#E5E5E5'": "'var(--brutal-text)'",
  "'#6B6B6B'": "'var(--brutal-muted)'",
  "'#2A2A2A'": "'var(--brutal-border)'",
  "'#FF5F1F'": "'var(--brutal-orange)'",
  "'#00FF41'": "'var(--brutal-green)'",
  "'#FFF01F'": "'var(--brutal-yellow)'",
  "'rgba(0,0,0,1)'": "'var(--brutal-shadow)'",
  "'rgba(0,0,0,0.85)'": "'rgba(0,0,0,0.85)'", // keep overlay
  "'#fff'": "'var(--brutal-text)'", // wait, border is usually #fff in dark mode, but in style objects it's often border color or text color. For generic, it's safer to not map #fff / #000 directly unless contextual.
  "'#000'": "'var(--brutal-btn-text)'",
  "'#FF0000'": "'#FF0000'", // danger color
};

const unquotedMap = {
  "#0D0D0D": "var(--brutal-input)",
  "#1A1A1A": "var(--brutal-card)",
  "#E5E5E5": "var(--brutal-text)",
  "#6B6B6B": "var(--brutal-muted)",
  "#2A2A2A": "var(--brutal-border)",
  "#FF5F1F": "var(--brutal-orange)",
  "#00FF41": "var(--brutal-green)",
  "#FFF01F": "var(--brutal-yellow)",
  "rgba(0,0,0,1)": "var(--brutal-shadow)",
};

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      for (const [key, val] of Object.entries(map)) {
        if (content.includes(key)) {
          content = content.split(key).join(val);
          changed = true;
        }
      }
      
      for (const [key, val] of Object.entries(unquotedMap)) {
        if (content.includes(key)) {
          content = content.split(key).join(val);
          changed = true;
        }
      }
      
      // Specifically fix borders that hardcoded #fff or #000
      if (content.includes("border: '3px solid #fff'")) {
        content = content.split("border: '3px solid #fff'").join("border: '3px solid var(--brutal-border)'");
        changed = true;
      }
      if (content.includes("borderLeft: isActive ? '3px solid #00FF41' : '3px solid transparent'")) {
        content = content.split("borderLeft: isActive ? '3px solid #00FF41' : '3px solid transparent'").join("borderLeft: isActive ? '3px solid var(--brutal-green)' : '3px solid transparent'");
        changed = true;
      }

      if (changed) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Updated ' + fullPath);
      }
    }
  }
}

walk('./components');
walk('./app');
