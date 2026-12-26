// Puts the saved look on the page before anything is drawn.
{ let l = {}; try { l = JSON.parse(localStorage.getItem('chore-jar.look')) || {}; } catch { /* starts plain */ }
  Object.assign(document.documentElement.dataset, { look: l.look || 'jar', mode: l.mode || 'auto', text: l.text || 'normal', contrast: l.contrast ? 'high' : 'normal' }); }
