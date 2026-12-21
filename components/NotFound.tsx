type NotFoundCopy = { title: string; body: string; home: string; homeHref: "/" | "/es" };

export function NotFound({ copy }: { copy: NotFoundCopy }) {
  return (
    <main id="main">
      <h1>{copy.title}</h1>
      <p>{copy.body}</p>
      <p>
        <a href={copy.homeHref}>{copy.home}</a>
      </p>
    </main>
  );
}
