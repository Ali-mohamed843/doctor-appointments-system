import { isRouteErrorResponse, useRouteError } from 'react-router'
import { Button, Logo } from '@/components/ui'

export default function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <Logo />
      <h1 className="text-3xl font-extrabold tracking-tight">
        {notFound ? 'Page not found' : 'Something went wrong'}
      </h1>
      <p className="max-w-md text-slate-600">
        {notFound
          ? 'The page you are looking for does not exist.'
          : 'Please reload the page or head back home.'}
      </p>
      <Button to="/">Back to home</Button>
    </div>
  )
}
