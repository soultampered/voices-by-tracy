import '@styles/globals.css';
import React from "react";
import CookiePopup from "@components/CookiePopup";
import { VideoProvider } from "app/[locale]/context/VideoContext.js";
import { ModalProvider } from "./context/ModalContext";
import LargePlayer from "@components/LargePlayer";
import ModalContainer from "@components/ModalContainer";
import {ChakraProvider} from "@chakra-ui/react";
import initTranslations, { i18nNamespaces } from 'app/i18n';
import TranslationsProvider from "@components/TranslationsProvider";

export const metadata = {
    title: "Voices by Tracy",
    description: "The portfolio site of Tracy-Ann Leith to showcase her work and connect with people",
    icons: {
        icon: '/favicon.ico',
    }
}

const RootLayout = async ({ children, params }) => {
    const { locale } = await params;
    const { resources } = await initTranslations(locale, i18nNamespaces);

    return (
            <html lang={locale}>
            <body className="enter-card-background">
            <TranslationsProvider resources={resources} locale={locale} namespaces={i18nNamespaces}>
            <ChakraProvider>
                <ModalProvider>
                    <VideoProvider>
                        <div className="main">
                            <main className="app overflow-hidden">
                                {children}
                            </main>
                        </div>
                        <LargePlayer />
                        <ModalContainer />
                    </VideoProvider>
                </ModalProvider>
                <CookiePopup />
            </ChakraProvider>
            </TranslationsProvider>
            </body>
            </html>
    )
}

export default RootLayout;