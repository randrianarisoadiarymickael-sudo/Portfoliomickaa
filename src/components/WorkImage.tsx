import { MdArrowOutward } from "react-icons/md";

interface Props {
  image: string;
  alt: string;
  link?: string;
}

const WorkImage = ({ image, alt, link }: Props) => {
  const img = <img src={image} alt={alt} loading="lazy" decoding="async" draggable={false} />;
  return (
    <div className="work-image">
      {link ? (
        <a
          className="work-image-in"
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="disable"
          aria-label={`${alt} : ouvrir le projet`}
        >
          <span className="work-link" aria-hidden="true">
            <MdArrowOutward />
          </span>
          {img}
        </a>
      ) : (
        <div className="work-image-in">{img}</div>
      )}
    </div>
  );
};

export default WorkImage;
