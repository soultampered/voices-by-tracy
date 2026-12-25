import Header from '@components/Header.js';
import About from '@components/About.js';
import Testimonials from "@components/Testimonials";
import HeroReel from "@components/HeroReel";
import Footer from '@components/Footer.js';
import {buttonList} from "@public/demoData.js";

export default async function Home(){

    const auditionBtn = buttonList.find((button) => button.id === '1');
    const submitBtn = buttonList.find((button) => button.id === '3');
    const closeBtn = buttonList.find((button) => button.id === '4');

    return (
        <>
            <div className='background'>
                <Header/>
                <HeroReel/>
                <div className="bodyContainer">
                    <About auditionBtn={auditionBtn} closeBtn={closeBtn} submitBtn={submitBtn}/>
                    <Testimonials/>
                </div>
            </div>
            <Footer auditionBtn={auditionBtn}/>
        </>
    );
}
