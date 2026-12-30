export function DecorativeBackground() {
  return (
    <>
      {/* Supplied warm ivory backdrop with 4 floral corners, Madurai temple gopuram, and bottom elephant vine border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-bottom bg-no-repeat"
        style={{ backgroundImage: "url('/assets/contact/contact-bg.png')" }}
      />
      {/* Gentle readability veil on smaller screens where text stacks near the temple illustration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[#FFF7EC]/55 lg:bg-transparent"
      />
    </>
  );
}
