import { useAuth } from "../context/AuthContext";
import {  useNavigate } from 'react-router-dom';
import './Home.css';
import heroImage1  from '../assets/899289.JPG';
import heroImage2  from '../assets/1520441.JPG';
import heroImage3  from '../assets/1582334.JPG';
import heroImage4  from '../assets/heroImage4.JPG';
import heroImage5  from '../assets/heroImage5.png';
import heroImage6  from '../assets/heroImage6.png';
import heroImage7  from '../assets/heroImage7.png';


const COLLAGE_IMAGES = [
    heroImage1,
    heroImage2,
    heroImage3,
    heroImage4,
    heroImage5,
    heroImage6,
    heroImage7,
    heroImage1,
    heroImage2,
    heroImage3,
    heroImage4,
    heroImage5,
    heroImage6,
    heroImage7,
    heroImage1,
    heroImage2,
    heroImage3,
    heroImage4,
    heroImage5,
    heroImage6,
    heroImage7,
    heroImage1,
    heroImage2,
    heroImage3,
    heroImage4,
    heroImage5,
    heroImage6,
    heroImage7,
];

const COLLAGE_TILES = 26;


export default function Home() {
  //  const { isLoggedIn, login } = useAuth();
    const { session, tenant, loading } = useAuth();
    const navigate = useNavigate();
   // const location = useLocation();

    //CTA = Call to Action, means a button, link, or instruction that encourages the user to do something next
    const handleCta = () => {
        if (!session) navigate('/login');
        else if (!tenant) navigate('/onboarding');
        else navigate('/calendar');
    };

    const ctaLabel = !session ? '登录才能使用哦～' : !tenant ? '设置我们的角落' : '进入角落';

    // ?. means if location.state exist, get .from, otherwise undefined.
    // const redirectedFrom = (location.state as { from?: string } | null)?.from;
    // console.log("redirectedFrom: "+redirectedFrom);

    // const handleLogin = () => {
    //     //This is just the placeholder Auth, will swap for the real login flow once the backend exists.
    //     login();

    //     //deep linking redirects
    //     navigate(redirectedFrom && redirectedFrom !== '/' ? redirectedFrom : '/calendar');
    // };

    return (
        <div className="home">
            <div className="home__collage">
                {Array.from({ length: COLLAGE_TILES }, (_, i) => (
                    <img 
                        key={i}
                        src={COLLAGE_IMAGES[i % COLLAGE_IMAGES.length]} 
                        alt="" 
                        className="home__collage-img"
                    />
                ))}
            </div>

            <div className="home__hero">
                <h1 className="home__title">我们的角落</h1>
                <p className="home__subtitle">
                    属于我们俩的角落，活动安排，值得纪念的照片影片，还有神秘的秘密！
                    <br />
                    版本持续更新后，会有更多有趣甜蜜好玩的！登录才可以用～
                </p>

                {/* {redirectedFrom && !isLoggedIn && (
                    <p className="home__notice">先登录才能查看这个页面哦</p>
                )} */}

                {/* {isLoggedIn ? (
                    <button className="btn btn-primary home__cta" 
                        onClick={() => navigate('/calendar')}>
                            进入角落 <span aria-hidden="true"></span>
                        </button>
                ) : (
                    <button className="btn btn-primary home__cta"
                        onClick={handleLogin}
                        type="button">
                            登录才能使用 <span aria-hidden="true"></span>
                        </button>
                )} */}

                <button className="btn btn-primary home__cta" onClick={handleCta} disabled={loading} type="button">
                    {loading ? '加载中...' : ctaLabel} <span aria-hidden="true">♡</span>
                </button>
            </div>
        </div>
    );
}
