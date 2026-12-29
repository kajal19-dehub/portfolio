import type { IconType } from 'react-icons'
import {
  SiAngular, SiAnsible, SiBootstrap, SiCplusplus, SiCoursera, SiDocker, SiExpress,
  SiGeeksforgeeks, SiGithub, SiHtml5, SiInfosys, SiJavascript, SiJsonwebtokens,
  SiLeetcode, SiLinux, SiMongodb, SiMysql, SiNextdotjs, SiNodedotjs, SiPython, SiReact,
  SiPuppet, SiRender, SiTerraform, SiTypescript, SiVercel, SiWhatsapp,
} from 'react-icons/si'
import { FaAws, FaCss3Alt, FaJava, FaLinkedin, FaGraduationCap, FaCode } from 'react-icons/fa'
import { VscOpenai, VscCode } from 'react-icons/vsc'
import { FiActivity, FiMail, FiDatabase, FiRepeat, FiServer, FiExternalLink } from 'react-icons/fi'
import { portfolio as p, type Milestone, type Project } from '../data/portfolio'
import { AsciiPortrait } from './AsciiPortrait'
import { AnimatedHeading } from './AnimatedHeading'

const logos: Record<string, [IconType,string]> = {
  'Next.js': [SiNextdotjs, '#eee'],
  Angular: [SiAngular, '#ed2359'], TypeScript: [SiTypescript, '#3178c6'],
  'Node.js': [SiNodedotjs, '#6db447'], 'Express.js': [SiExpress, '#ddd'],
  MongoDB: [SiMongodb, '#48a748'], JWT: [SiJsonwebtokens, '#f252af'],
  Bootstrap: [SiBootstrap, '#9b65fd'], React: [SiReact, '#61dafb'],
  JavaScript: [SiJavascript, '#f7df1e'], 'OpenAI API': [VscOpenai, '#fff'],
  Java: [FaJava, '#f44336'], 'C++': [SiCplusplus, '#5798ca'], Python: [SiPython, '#ffdb4e'],
  HTML5: [SiHtml5, '#e54d26'], CSS3: [FaCss3Alt, '#3d8fc6'],
  Docker: [SiDocker, '#139fed'], GitHub: [SiGithub, '#eee'], Linux: [SiLinux, '#ddd'],
  Ansible: [SiAnsible, '#ee4545'], AWS: [FaAws, '#ff9900'], Terraform: [SiTerraform, '#9675ff'],
  Puppet: [SiPuppet, '#ffae1a'], Nagios: [FiActivity, '#71c8f4'],
  Vercel: [SiVercel, '#ddd'], Render: [SiRender, '#b69cf6'], MySQL: [SiMysql, '#4393ac'],
  'Visual Studio': [VscCode, '#b27be2'], JDBC: [FiDatabase, '#c69267'],
  'REST APIs': [FiServer, '#82cad3'], 'CI/CD basics': [FiRepeat, '#559cf5'],
}
const external = { target: '_blank', rel: 'noopener noreferrer' }

function Badges({items}: {items: string[]}) {
  return <ul className="badges">{items.map(item => {
    const [Icon, color] = logos[item] || []
    return <li key={item}>{Icon && <Icon color={color} aria-hidden="true" />}{item}</li>
  })}</ul>
}

function ProjectCard({ project }: {project: Project}) {
  const content = <><h3>{project.title}</h3><p>{project.description}</p><Badges items={project.stack} /></>
  return project.url
    ? <a className="card project" href={project.url} {...external}>{content}</a>
    : <article className="card project">{content}</article>
}

export function Projects() {
  return <div className="surface sheet">
    <AnimatedHeading>Projects</AnimatedHeading>
    <div className="grid">{p.projects.map(project => <ProjectCard key={project.title} project={project} />)}</div>
  </div>
}

export function Skills() {
  return <div className="surface sheet">
    <AnimatedHeading dots>Skills TLDR</AnimatedHeading>
    <div className="stack">{Object.entries(p.skills).map(([group,items]) =>
      <div className="card skill" key={group}><h3>{group}</h3><Badges items={items} /></div>)}</div>
  </div>
}

function Mark({item}: {item: Milestone}) {
  if (item.logo) return <img src={item.logo} alt="" loading="lazy" />
  const name = item.organization
  if (name.startsWith('Infosys')) return <SiInfosys className="infosys" color="#3eabe6" />
  if (name === 'GeeksforGeeks') return <SiGeeksforgeeks color="#49b26e" />
  if (name.startsWith('LeetCode')) return <SiLeetcode color="#ffa116" />
  if (name === 'Coursera') return <SiCoursera color="#508efe" />
  if (name === 'Oracle') return <span className="oracle">ORACLE</span>
  if (name.includes('Workshop')) return <FaCode />
  return <FaGraduationCap />
}

function ExperienceCard({item}: {item: Milestone}) {
  return <article className="card milestone">
    <div className="meta">{item.date}<span aria-hidden="true"><Mark item={item} /></span></div>
    <div><h3>{item.url ? <a href={item.url} {...external}>{item.title} <FiExternalLink aria-hidden="true" /></a> : item.title}</h3>
      <p className="org">{item.organization}</p>
      {item.description && <p>{item.description}</p>}
      {item.profile && <a className="profile-link" href={item.profile.url} {...external}>
        {item.profile.label} <FiExternalLink aria-hidden="true" />
      </a>}
    </div>
  </article>
}

export function Experience() {
  const items = [...p.experience,...p.education,...p.certifications,...p.awards]
  return <div className="surface sheet">
    <AnimatedHeading>Experience, Honors &amp; Education</AnimatedHeading>
    <div className="stack">{items.map(item => <ExperienceCard key={item.title} item={item} />)}</div>
  </div>
}

const contactSettings = { columns: 130, scale: 1.2, alignY: .74, brightness: 1.14 }
const contacts: [string, string | undefined, IconType, string][] = [
  ['Gmail', p.email && 'mailto:' + p.email, FiMail, '#ea4335'],
  ['WhatsApp', p.whatsapp && 'https://wa.me/' + p.whatsapp.replace(/\D/g,''), SiWhatsapp, '#25d366'],
  ['GitHub', p.github, SiGithub, '#eee'],
  ['LinkedIn', p.linkedin, FaLinkedin, '#0a86bd'],
]
if (import.meta.env.DEV) for (const [name, url] of contacts) {
  if (!url) console.warn('Missing contact destination for ' + name)
}

export function Contact() {
  return <div className="surface contact-sheet">
    <AnimatedHeading>Let's work together</AnimatedHeading>
    <div className="contact-layout">
      <div className="frame"><AsciiPortrait src={p.contactPhoto} settings={contactSettings} lazy /></div>
      <div className="card info">
        <h3>{p.fullName}</h3><p>{p.contact}</p>
        <div className="social">{contacts.map(([name,url,Icon,color]) => url &&
          <a key={name} className="btn" href={url} {...(url.startsWith('https:') ? external : {})}>
            <Icon aria-hidden="true" color={color} />[ {name} ]
          </a>)}
          {p.resumeUrl && <a className="btn" href={p.resumeUrl} {...external}>[ Résumé ]</a>}
        </div>
      </div>
    </div>
  </div>
}
