import { useState } from 'react'

// Shows the photo, or the person's initials if there is no photo or it fails to load
export default function Avatar({ name = '?', photoUrl, size = 56 }) {
  const [failedUrl, setFailedUrl] = useState(null)
  const style = { width: size, height: size, fontSize: size / 2.6 }
  if (photoUrl && failedUrl !== photoUrl) {
    return <img className="avatar" style={style} src={photoUrl} alt={name} onError={() => setFailedUrl(photoUrl)} />
  }
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  return <div className="avatar" style={style}>{initials}</div>
}
