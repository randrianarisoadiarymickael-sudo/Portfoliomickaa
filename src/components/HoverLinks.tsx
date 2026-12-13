import "./styles/style.css";

const HoverLinks = ({ text, cursor }: { text: string; cursor?: boolean }) => {
  return (
    <span className="hover-link" data-cursor={cursor ? undefined : "disable"}>
      <span className="hover-in">
        {text} <span className="hover-dup" aria-hidden="true">{text}</span>
      </span>
    </span>
  );
};

export default HoverLinks;
