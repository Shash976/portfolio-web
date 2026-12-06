// The hero. Markup: **bold**, {blue|term}, {red|the point}. See Rich.jsx.
import { EMAIL, GH_USER, LINKEDIN_USER } from '../config'

export const hero = {
  name: 'Shashwat Goel',
  subtitle: "CS @ Purdue University '29",
  annotation: 'West Lafayette, IN',
  opening:
    'I write software that has to agree with hardware. This summer that was ' +
    '{blue|eda-rl}, an open-source tool that uses reinforcement learning to tune ' +
    'chip build settings, and {red|shrinking Chronos-2 six times over} with under ' +
    '1% more forecast error. Before that, biosensors, and a robot arm learning ' +
    'to bow a cello.',

  // Under the opening line, so nobody has to scroll to Write Back to reach me.
  // Handles come from config.js. Add a resume here once there is a file for it.
  links: [
    { label: EMAIL,      href: `mailto:${EMAIL}` },
    { label: 'github',   href: `https://github.com/${GH_USER}` },
    { label: 'linkedin', href: `https://linkedin.com/in/${LINKEDIN_USER}` },
  ],
}
