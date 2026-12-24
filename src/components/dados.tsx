export function Dados({ de }: { de: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(de).replace(/</g, "\\u003c"),
      }}
    />
  );
}
