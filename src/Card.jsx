import "./Card.css"

const Card = ({ cardImg, cardAlt, cardClassName }) => {
    return (
        <div id='card-display' aria-live='polite'>
            <img id='cardOnTable' className={cardClassName} src={cardImg} alt={cardAlt} />
        </div>
    )
}

export default Card
