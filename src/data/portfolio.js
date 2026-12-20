import { profile, work } from './facts.js'
export { about, skills, experience, navLinks } from './facts.js'
import profileImage from '../assets/profile.png'

const byNaturalPath = (a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })

const medproImageModules = import.meta.glob(
  '../../project/medpro/images/*.webp',
  { eager: true, import: 'default' },
)

const medproImages = Object.keys(medproImageModules)
  .sort(byNaturalPath)
  .map((path) => medproImageModules[path])

const hlmartImageModules = import.meta.glob(
  '../../project/HLMart/image/mobile/*.{jpeg,jpg,png,webp}',
  { eager: true, import: 'default' },
)

const hlmartImages = Object.keys(hlmartImageModules)
  .sort(byNaturalPath)
  .map((path) => hlmartImageModules[path])

const pakyawImageModules = import.meta.glob(
  '../../project/Pakyawkalabaw/image/mobile/*.{jpeg,jpg,png,webp}',
  { eager: true, import: 'default' },
)

const pakyawImages = Object.keys(pakyawImageModules)
  .sort(byNaturalPath)
  .map((path) => pakyawImageModules[path])

const bringhacksImageModules = import.meta.glob(
  '../../project/Bringhacks/image/mobile/*.{jpeg,jpg,png,webp}',
  { eager: true, import: 'default' },
)

const bringhacksImages = Object.keys(bringhacksImageModules)
  .sort(byNaturalPath)
  .map((path) => bringhacksImageModules[path])

export const site = { ...profile, profileImage }
const galleries = {
  medpro: medproImages,
  pakyawkalabaw: pakyawImages,
  bringhacks: bringhacksImages,
  hlmart: hlmartImages,
}
export const projects = work.map((project) => ({
  ...project,
  images: galleries[project.id],
}))
