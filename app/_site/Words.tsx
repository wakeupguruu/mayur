import { Fragment } from "react";

/**
 * Text cut into words on the server, so effects can move them one by one without rewriting
 * what React drew. The text itself stays ordinary text for screen readers and search.
 * Each word is a direct child of the element around it: the 3D effect needs that.
 */
export function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="ab-word">{word}</span>
    </Fragment>
  ));
}
