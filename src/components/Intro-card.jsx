import { useState } from "react";
return(
        <div className="card" onClick={props.onClick} style={{ backgroundColor: bgColor }}>
            <h1 className ="topic">{props.topic}</h1>
            <h2 className="statement">{props.statement}</h2>
            <img src={props.source} alt={props.topic}/>

        </div>
    );