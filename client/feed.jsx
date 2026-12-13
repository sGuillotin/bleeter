const helper = require('./helper.js');
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require('react-dom/client');

const handlePost = (e, onPostAdded) => {
    e.preventDefault();
    helper.hideError();

    const content = e.target.querySelector('#postContent').value;
    const isPrivate = e.target.querySelector('#privateBox').checked;

    if (!content) {
        helper.handleError('empty bleet!');
        return false;
    }

    helper.sendPost(e.target.action, { content, isPrivate }, onPostAdded);
    // content.parent = ''; // clear box after submitting? - breaks here
    return false;
};


const PostForm = (props) => {
    return (
        <form
            id="postForm"
            onSubmit={(e) => handlePost(e, props.triggerReload)}
            name="postForm"
            action="/feed"
            method="POST"
            className="postForm"
        >
            <input id="postContent" type="text" name="name" placeholder="your bleet here" />
            <input type="checkbox" id="privateBox" defaultChecked={props.isPrivate}/>
            {/* <input type="checkbox" id="privateBox" defaultChecked={true} /> */}
            <label htmlFor="privateBox">Private</label>
            <input className="makePostSubmit" type="submit" value="Bleet" />
        </form>
    );
};

const PostList = ({posts}) => {
    // all our parameters used to be bundled as a "props" object
    // allowing us to access props.xyz
    // now since we only expect one we can destructure it in our parameter list using {posts}

    if (posts.length === 0) {
        return (
            <div className="postList">
                <h3 className="emptyPost">No Bleets Yet!</h3>
            </div>
        );
    }

    const postNodes = posts.map((post) => {
        // post
        //  ._id
        //  .content
        //  .authorId
        //      ._id
        //      .img
        //      .username
        return (
            //display author's pfp, format bleet here
            <div key={post._id} className="post">
                <img src={post.authorId.img} title={`${post.authorId.username}'s Profile Picture`} 
                    alt={`${post.authorId.username}'s Profile Picture`}
                    className="postFace"
                    onError={(e) => {e.currentTarget.onerror = null;
                    e.currentTarget.src = '/assets/img/sheep-icon.jpeg';}}/>
                {/* <h3>{ Author DisplayName and @username }</h3> */}
                <h3>Display Name</h3>
                <h3>@{post.authorId.username}</h3>
                <h3 className="postContent">{post.content}</h3>
            </div>
        );
    });

    return (
        <div className="postList">
            {postNodes}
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


const App = ({isPrivate}) => {
    const [reloadPosts, setReloadPosts] = useState(false);

    // useEffect here so AdSlot can access profile data
    const [postList, setPosts] = useState([]);
    const [isPremium, setIsPremium] = useState(true);   //useState(default shape/values)
    //      set to true while loading so ads don't flicker

    useEffect(() => {
        const loadPostsFromServer = async () => {
            // if isPrivate is true, fetch
            // '/getPosts' or '/getPosts?isPrivate=true'
            const endpoint = isPrivate ? '/getPosts?isPrivate=true' : '/getPosts';
            const response = await fetch(endpoint);
            const data = await response.json();
            setPosts(data.posts);
            setIsPremium(data.account.isPremium);
            // data.posts = all public posts/user's private posts
            // data.account = req.session.account
        };
        loadPostsFromServer();
    }, [reloadPosts]);



    return (
        <div>
            <div id="makePost">
                <PostForm triggerReload={() => setReloadPosts(!reloadPosts)} isPrivate={isPrivate} />
            </div>
            <div id="adSlot">
                <AdSlot isPremium={isPremium} />
            </div>
            <div id="posts">
                {/* <PostList posts={[]} reloadPosts={reloadPosts} /> */}
                <PostList posts={postList} />
            </div>
        </div>
    );
};

const init = () => {
    const app = document.getElementById('app');

    const root = createRoot(app);
    root.render(<App isPrivate={ app.dataset.isPrivate === 'true' } />);
    // "is-private" from handlebars comes in as "isPrivate"
};

window.onload = init;