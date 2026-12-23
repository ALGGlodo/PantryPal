import {useState} from 'react';
import {ChefHat} from "lucide-react";

const confettiColors = ["var(--tomato)", "var(--yolk)", "var(--green)", "var(--green-dark)"];

const getImageUrl = (image) => (
    image.startsWith("http") ? image : `https://img.spoonacular.com/ingredients_100x100/${image}`
);

    function StepItems({items, titles}){
        if(!items || items.length === 0) return null;

        return(
            <div className="cook-extras">
                <h2 className="cook-extras-title">{titles}</h2>
                <ul className="cook-items">
                    {items.map((item, index) => (
                        <li key={`${item.id}-${index}`}>
                            <img src={getImageUrl(item.image)} alt="" loading="lazy" />
                            {item.name}
                        </li>
                    ))}
                </ul>
            </div>
        )
    }

function CookMode({recipe, onExit, onFinish}) {
    const [stepIndex, setStepIndex] = useState(0);
    const [finished, setFinished] = useState(false);
    const steps= recipe.analyzedInstructions[0]?.steps || [];

    const isFirst = stepIndex === 0;
    const isLast = stepIndex === steps.length - 1;

    const handleNext = () => {
        if(isLast){
            setFinished(true);
        }else{
            setStepIndex(stepIndex + 1);
        }
    };

    if(finished){
        return(
            <div className="cook-mode cook-done">
                 {Array.from({ length: 24 }).map((_, i) => (
                    <span key={i} className="confetti" style={{ "--i": i, "--color": confettiColors[i % confettiColors.length] }}></span>
                 ))}

                 <div className="done-badge">
                    <ChefHat size={48} />
                 </div>
                 <h1>Enjoy your meal!</h1>
                 <p>You just cooked {recipe.title}</p>
                 <button type="button" className="btn" onClick={onFinish}>Exit Recipe</button>
            </div>
        )
    }

    return (
        <div className="cook-mode">
            <button type="button" className="back-btn" onClick={onExit}>
                Exit Cooking
            </button>

            <h1>{recipe.title}</h1>
            <p>Step {stepIndex + 1} of {steps.length}</p>
            <div className="cook-progress">
                <i style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }}></i>    
            </div> 

            <p className="cook-step">
                {steps[stepIndex]?.step}
            </p>

            <StepItems titles="You'll need" items={steps[stepIndex]?.ingredients} />
            <StepItems titles="You'll use" items={steps[stepIndex]?.equipment} />

            <div className="cook-nav">
                <button type="button" className="cook-back" 
                onClick={() => setStepIndex(stepIndex - 1)} disabled={isFirst}>
                Back
                </button>

                <button type="button" className="btn-next" onClick={handleNext}>
                {isLast ? "Finish" : "Next"}
                </button>
            </div>
        </div>
    );
}

export default CookMode;