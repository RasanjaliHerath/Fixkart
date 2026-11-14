import { Link } from 'react-router-dom'
import Container from '../components/common/Container.jsx'
export default function NotFound() { return <Container className="placeholder-wrap"><div className="placeholder-card"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1>Looks like this page took a detour.</h1><p>The address may have changed or the page is not here.</p><Link className="button button-primary" to="/">Back to home</Link></div></Container> }
