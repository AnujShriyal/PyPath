import {
  Sprout,
  GitBranch,
  Repeat,
  Blocks,
  Rocket,
  Layers,
  ShieldCheck,
  Box,
  ChartNoAxesColumn,
  ArrowDownWideNarrow,
  Network,
  Waypoints,
  Puzzle,
  Trophy,
  Braces,
  CodeXml,
  Flame,
} from 'lucide-react'
const icons = {
  sprout: Sprout,
  'git-branch': GitBranch,
  repeat: Repeat,
  blocks: Blocks,
  rocket: Rocket,
  layers: Layers,
  'shield-check': ShieldCheck,
  box: Box,
  'chart-no-axes-column': ChartNoAxesColumn,
  'arrow-down-wide-narrow': ArrowDownWideNarrow,
  network: Network,
  waypoints: Waypoints,
  puzzle: Puzzle,
  trophy: Trophy,
  braces: Braces,
  'code-xml': CodeXml,
  flame: Flame,
}
export default function Icon({ name }) {
  const Symbol = icons[name]
  return <Symbol />
}
