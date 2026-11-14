import fallback from '../../assets/images/display.svg'

export default function ProductImage({ src, alt = '', ...props }) {
  return <img {...props} src={src || fallback} alt={alt} onError={event => {
    const image = event.currentTarget
    if (image.getAttribute('src') !== fallback) image.src = fallback
  }}/>
}
