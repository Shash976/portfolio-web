// Page-level copy: the nav, the loader and the footer.
//
// Nav labels must match the section headings they scroll to -- a control that
// says "Built" should not land on a section called something else. They also
// have to fit across the sheet on one line; keep them short.

export const nav = {
  logo: 'sg',
  sections: [
    { id: 'about',        label: 'About' },
    { id: 'research',     label: 'Research' },
    { id: 'experience',   label: 'Experience' },
    { id: 'projects',     label: 'Built' },
    { id: 'publications', label: 'Papers' },
    { id: 'skills',       label: 'Tools' },
    { id: 'personal',     label: 'Off Hours' },
    { id: 'placesmap',    label: 'Places' },
    { id: 'contact',      label: 'Write Back' },
  ],
}

// Shown only when it has keyboard focus, as the first stop in the tab order.
export const skipLink = 'Skip to the writing'

export const loader = {
  name: 'Shashwat Goel',
  status: 'writing…',
  skip: 'Skip',
}

export const footer = {
  line: name => `Written by ${name}, ${new Date().getFullYear()}`,
  name: 'Shashwat Goel',
  meta: 'react + vite · every line on this page is 36px apart',
}
