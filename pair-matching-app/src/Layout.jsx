import React from 'react';

export default function Layout({ children, currentPageName }) {
    return (
        <>
            <style>{`
                @font-face {
                    font-family: 'Keter YG';
                    src: url('https://drive.google.com/uc?export=download&id=195byHYuLU-HfaB3HV8EXL2BYJGonzRWX') format('truetype');
                    font-weight: 500;
                    font-style: normal;
                    font-display: swap;
                }

                * {
                    font-family: 'Keter YG', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif !important;
                }
            `}</style>
            {children}
        </>
    );
}
