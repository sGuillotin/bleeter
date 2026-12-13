const helper = require('./helper.js');
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');


const handleLogout = async () => {
   await fetch('/logout', { method: 'POST' });
//   window.location.href = '/login';
//  window.location.href = '/logout';
};


const handlePasswordChange = (e, onPasswordChanged) => {
    e.preventDefault();
    helper.hideError();
    
    // type old password --> check using Account.authenticate()
    // just type new password --> instantly updated
    const oldPass = e.target.querySelector('#oldPass').value;
    const newPass = e.target.querySelector('#newPass').value;


    // if nothing was entered
    if (!newPass || !oldPass) {
        helper.handleError('All fields are required.');
        return false;
    }

    // if password isn't new
    if (newPass === oldPass) {
        helper.handleError('Please enter two different passwords.');
        return false;
    }

    // this send post should send off to helper.js which will send our stuff to Account.changePassword() which will handle the mongo magic
    // helper.sendPost(e.target.action, { newPass, oldPass }, onPasswordChanged);
    helper.sendPost(e.target.action, { newPass, oldPass }, (postResult) => {
        // use onPwdChanged as the callback fxn, with a caveat:
        // if helper was successful, clear the form's inputs
        if(!postResult.error){
            e.target.reset();
        }
        onPasswordChanged();
    });

    // display confirmation: need to do through Account controller? (can/should that access helper?)
    //     - no.
    //     - Account controller is on Node server, helper.js is on user's browser
    //     - they can only communicate via JSON
    // console.log('Your password has been updated to\n', {newPass}); // needs to await
    // console.log / helper.handleError
    return false; // don't I want to return props.reload=true?  yes but this is fine. onPassChanged is what calls props.reload=true
};

const handleTogglePremium = (onPremiumToggled) => {
    helper.sendPost('/togglePremium', {}, onPremiumToggled);
        return false;
};

const ChangePasswordForm = (props) => {
    return(
        <form
            id="changePasswordForm"
            name="changePasswordForm"
            onSubmit={(e) => handlePasswordChange(e, props.triggerReload)}
            action="/changePassword"
            method="POST"
            className="passwordForm"
            style={{placeSelf: "center"}}
        >
            <p>Change Password</p>
            <label htmlFor="oldPass">Old password: </label>
            <input id="oldPass" type="password" name="oldPass" placeholder="your old password" />
            <br />
            <label htmlFor="newPass">New password: </label>
            <input id="newPass" type="password" name="newPass" placeholder="your new password" />
            <input className="formSubmit" type="submit" value="Change" />
        </form>
    );
};

const TogglePremiumButton = (props) => {
    return(
        <button
            type="button"
            className="button"
            // onClick={(e) => handleTogglePremium(e, props.triggerReload)}
            onClick={() => handleTogglePremium(props.triggerReload)}
            style={{placeSelf: "center", color: "black"}}
            >Toggle Premium!
        </button>
        //  {/* go Basic! // go Premium!  */}
        //  {/*  -- ternary operator here? yes but would need to move getProfile data "up one level" */}
    );
};

// const ProfileData = () => {
const ProfileData = (props) => {
    const [profileData, setData] = useState({
        img: 'assets/img/bleeter-sheep.png',
        // displayName: 'M Wazowski',
        username: 'm-wazowski'
    });

    // use magic to get data from mongo user data
    useEffect(() => {
        const loadDataFromServer = async () => {
            const response = await fetch('/getProfile');
            const data = await response.json();
            // make sure we have the data before we bring it in!
            console.log("data", data);
            if(data){
                setData(data);
            }
        };
        loadDataFromServer();
    }, [props.reloadData]);
    
    // display data - format here
    return (
        <div id="data"
                style={{display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr", gap: "15px", margin: "30px 0"}}>
            <div id="left" style={{placeSelf: "center end"}}>
                <img src={profileData.img} alt={`${profileData.username}'s avatar`}
                style={{ maxWidth: '60px', maxHeight: '60px', width: 'auto', height: 'auto', objectFit: 'contain' }} />
            </div>
            <div id="right" style={{placeSelf: "center left"}}>
                {/* {profileData.displayName}<br/> */}
                @{profileData.username}
            </div>
        </div>
    );
};

const PageContent = () => {
    const [reloadData, setReloadData] = useState(false);

    return (
        <div>
            <div id='profileHeader'>
                <ProfileData reloadData={reloadData} />
            </div>
            <div id='changePasswordFormHolder'>
                <ChangePasswordForm triggerReload={() => setReloadData(!reloadData)} />
            </div>
            <div id='togglePremiumButtonHolder'>
                <TogglePremiumButton triggerReload={() => setReloadData(!reloadData)} />
            </div>
            <a className='button' href="/logout" style={{placeSelf: "center"}}>Log out</a>
            {/* <button
                type="button"
                className="button"
                onClick={handleLogout}
                style={{placeSelf: "center"}}
            >Log out
            </button> */}
        </div>
    );
};

const init = () => {
    const root = createRoot(document.getElementById('content'));
    root.render(<PageContent />);
};

window.onload = init;