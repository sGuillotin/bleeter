const helper = require('./helper.js');
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');

const handleDomo = (e, onDomoAdded) => {
    e.preventDefault();
    helper.hideError();

    const content = e.target.querySelector('#postContent').value;

    if (!content) {
        helper.handleError('empty bleet!');
        return false;
    }

    helper.sendPost(e.target.action, { content }, onDomoAdded);
    return false;
};

const DomoForm = (props) => {
    return (
        <form
            id="domoForm"
            onSubmit={(e) => handleDomo(e, props.triggerReload)}
            name="domoForm"
            action="/feed"
            method="POST"
            className="domoForm"
        >
            <input id="postContent" type="text" name="name" placeholder="your bleet here" />
            <input className="makeDomoSubmit" type="submit" value="Bleet" />
        </form>
    );
};

const DomoList = ({domos}) => {
    // all our parameters used to be bundled as a "props" object
    // allowing us to access props.xyz
    // now since we only expect one we can destructure it in our parameter list using {domos}
    
    /*
    const [domos, setDomos] = useState([props.domos]);

    useEffect(() => {
        const loadDomosFromServer = async () => {
            const response = await fetch('/getDomos');
            const data = await response.json();
            setDomos(data.domos);
            // data.domos = domos from current session account
        };
        loadDomosFromServer();
    }, [props.reloadDomos]);
    */

    if (domos.length === 0) {
        return (
            <div className="domoList">
                <h3 className="emptyDomo">No Bleets Yet!</h3>
            </div>
        );
    }

    const domoNodes = domos.map((domo) => {
        return (
            // TODO set to author's pfp, etc
            //      - need to also display author by authorId, not just session account
            <div key={domo._id} className="domo">
                <img src={"/assets/img/sheep-icon.jpeg"} alt="domo face" className="domoFace" />
                <h3 className="postContent">{domo.content}</h3>
            </div>
        );
    });

    return (
        <div className="domoList">
            {domoNodes}
        </div>
    );
};

const AdSlot = ({isPremium}) => {
    // stretch - source from random list of ads - potential data model
    // for now - hardcode prototype
    // same format as a post - take same CSS grid layout

    if(isPremium){
        return (
            <div>Thank you for being a Premium member!</div>
        );
    } else {
        return (
            <div>Ad here</div>
        );
    }
    // could also use a ternary operator here but it would make this harder to read for myself
};


const App = () => {
    const [reloadDomos, setReloadDomos] = useState(false);

    // useEffect here so AdSlot can access profile data
    const [domoList, setDomos] = useState([]);
    const [isPremium, setIsPremium] = useState(true);   //useState(default shape/values)
    //      set to true while loading so ads don't flicker

    useEffect(() => {
        const loadDomosFromServer = async () => {
            const response = await fetch('/getDomos');
            const data = await response.json();
            setDomos(data.domos);
            setIsPremium(data.account.isPremium);
            // data.domos = domos from current account
            // data.account = req.session.account
        };
        loadDomosFromServer();
    }, [reloadDomos]);


    return (
        <div>
            <div id="makeDomo">
                <DomoForm triggerReload={() => setReloadDomos(!reloadDomos)} />
            </div>
            <div id="domos">
                {/* <DomoList domos={[]} reloadDomos={reloadDomos} /> */}
                <DomoList domos={domoList} />
            </div>
            <div id="adSlot">
                <AdSlot isPremium={isPremium} />
            </div>
        </div>
    );
};

const init = () => {
    const root = createRoot(document.getElementById('app'));
    root.render(<App />);
};

window.onload = init;