// 컴포넌트 레벨 권한 게이트
// permission이 false면 null을 반환 (노드 자체를 숨김)

interface PermissionGateProps {
  permission: boolean
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function PermissionGate({ permission, children, fallback = null }: PermissionGateProps) {
  if (!permission) {
    return <>{fallback}</>
  }
  return <>{children}</>
}
