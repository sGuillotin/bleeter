const helper = require('./helper.js');
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');


const handlePasswordChange = (e, onPasswordChanged) => {
    e.preventDefault();
    helper.hideError();
    
    // type old password --> check using mongo
    // just type new password --> instantly updated
    
    //const username = e.target.querySelector('#user').value;
    //const oldPass = e.target.querySelector('#oldPass').value;
    const newPass = e.target.querySelector('#newPass').value;

    // if nothing was entered
    if (!newPass) {
        helper.handleError('Please enter a new password!');
        return false;
    }

    // if password isn't new
    // if (newPass === oldPass) {
    //     helper.handleError('Please enter a new password. That is your old password.');
    //     return false;
    // }

    // this send post should send off to helper.js which will send our stuff to Account.changePassword() which will handle the mongo magic
    helper.sendPost(e.target.action, { newPass }, onPasswordChanged);
    // have props.triggerReload down here?
    return false;
};

const ChangePasswordForm = () => {
    return(
        <form
            id="changePasswordForm"
            name="changePasswordForm"
            onSubmit={(e) => handlePasswordChange(e, props.triggerReload)}
            // onSubmit={handlePasswordChange(e)}
            // onSubmit={handlePasswordChange}
            action="/changePassword"
            method="POST"
            className="passwordForm"
        >
            <label htmlFor="username">Change Password: </label>
            <input id="newPass" type="text" name="newPass" placeholder="your new password" />
            <input className="formSubmit" type="submit" value="Change Password" />
        </form>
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
            if(data.profileData){
                setData(data.profileData);
            }
        };
        loadDataFromServer();
    }, [props.reloadData]);
    

    // const profileData = req.session.account;

    // display data - format here
    return (
        <div id="data"
                style={{display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr", gap: "15px", margin: "30px 0"}}>
            <div id="left" style={{placeSelf: "center end"}}>
                <img src={profileData.img} alt={`${profileData.username}'s avatar`} />
            </div>
            <div id="right">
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
                {/* <ProfileData /> */}
            </div>
            <div id='changePasswordFormHolder'>
                <ChangePasswordForm triggerReload={() => setReloadData(!reloadData)} />
            </div>
            <a className='button' href="/logout">Log out</a>
        </div>
    );
};

const init = () => {
    const root = createRoot(document.getElementById('content'));
    root.render(<PageContent />);
};

window.onload = init;