type PageHeadingProps = {
  title: string
  description?: string
}

export function PageHeading({ title, description }: PageHeadingProps) {
  return (
    <div className="page-heading">
      <h1 className="page-heading__title">{title}</h1>
      {description && <p className="page-heading__description">{description}</p>}
    </div>
  )
}
