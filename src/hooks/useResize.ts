import { useEffect, useMemo, useState } from 'react'
import throttle from 'lodash/throttle'

export default function useResize(onResize: () => void, option?: { immediately?: boolean }) {
  const [size, setSize] = useState(innerWidth)
  const handleResize = useMemo(() => {
    return throttle(
      () => {
        setSize(innerWidth)
        onResize?.()
      },
      500,
      { trailing: false },
    )
  }, [onResize])

  useEffect(() => {
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [handleResize])

  useEffect(() => {
    if (!option?.immediately) {
      return
    }
    setTimeout(() => {
      onResize?.()
    }, 500)
  }, [onResize, option?.immediately])

  return [size, handleResize]
}
