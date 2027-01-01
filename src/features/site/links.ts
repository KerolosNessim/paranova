/** Shared by the header and the footer (a server component cannot read values from a client module). */
export const links = [
  ["/", "home"],
  ["/documentaries", "documentaries"],
  ["/podcasts", "podcasts"],
  ["/sketches", "sketches"],
  ["/history", "history"],
  ["/about", "about"],
] as const;

export const glass = "border-foreground/10 bg-background/60 backdrop-blur-xl backdrop-saturate-150";
