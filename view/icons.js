const icons={
  select:'M5 3l13 9-7 1-3 7z',rect:'M4 4h16v16H4z',ellipse:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',line:'M4 20L20 4',polygon:'M12 3l9 17H3z',frame:'M7 2v20M17 2v20M2 7h20M2 17h20',folder:'M3 7V5h7l2 3h9v11H3z',save:'M4 3h13l3 3v15H4z M8 3v6h8V3 M8 21v-8h8v8',export:'M12 15V3m-5 5 5-5 5 5 M4 14v6h16v-6',undo:'M9 5 3 11l6 6 M4 11h10q6 0 6 7',trash:'M3 6h18M8 6V3h8v3M6 6l1 15h10l1-15'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[name]+'"/></svg>';
}
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
