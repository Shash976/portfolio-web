// Publications and the patent. The [1] [2] [3] numbering here is real --
// these are citations, and the order is how they are referred to.
//
// Citations are copied from the Publications & Patent page in the Notion vault,
// which was checked against the journal pages.

const items = [
  {
    id: 'eclstat',
    type: 'Journal',
    variant: 'paper',
    title: 'Kumar, A., Goel, S., & Goel, S. (2025). ECLStat: A robust machine learning based visual imaging tool for electrochemiluminescence biosensing.',
    venue: 'Computers in Biology and Medicine',
    detail: '185, 109546.',
    doi: 'https://doi.org/10.1016/j.compbiomed.2024.109546',
    doiLabel: 'doi:10.1016/j.compbiomed.2024.109546',
  },
  {
    id: 'fuelcell',
    type: 'Journal',
    variant: 'paper',
    title: 'Dwivedi, S., Rao, L. T., Goel, S., Dubey, S. K., Javed, A., & Goel, S. (2024). Statistical analysis and optimization of fuel cells using the design of experiment.',
    venue: 'Proceedings of the IMechE, Part E',
    detail: '238(1), 280-287.',
    doi: 'https://doi.org/10.1177/09544089221142427',
    doiLabel: 'doi:10.1177/09544089221142427',
  },
  {
    id: 'patent',
    type: 'Patent',
    variant: 'patent',
    title: '"Portable ECL Device and Method for Processing ECL Signals"',
    venue: 'Indian Patent',
    detail: 'Filed 2024 · co-inventor · MMNE Lab, BITS Pilani Hyderabad',
    doi: null,
  },
]
export const publications = {
  eyebrow: 'peer reviewed',
  title: 'Publications and Patents',
  signal: 'dotted',
  items,
}
