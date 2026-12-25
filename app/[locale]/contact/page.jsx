export const metadata = {
    title: "Contact page",
    description: "Contact form to get in touch with Tracy",
};

import React from "react";
import Header from '@components/Header.js';
import NoSSRContact from '@components/NoSSRContact.js';
import Footer from '@components/Footer.js';
import {buttonList} from "@public/demoData.js";

export default async function ContactPage(){
    const auditionBtn = buttonList.find(button => button.id === '1');

    return (
        <>
            <div className='enter-card-background'>
                <Header/>
                <div className="bodyContainer">
                    <NoSSRContact/>
                </div>
                <Footer auditionBtn={auditionBtn}/>
            </div>
        </>
    );
}
