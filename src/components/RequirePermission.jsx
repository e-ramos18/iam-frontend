import { useSelector } from 'react-redux'
import { hasPermission } from '../utils/permissions'

export default function RequirePermission({ module, action, children }) {
  const permissions = useSelector((state) => state.auth.permissions)

  if (!hasPermission(permissions, module, action)) {
    return null
  }

  return <>{children}</>
}