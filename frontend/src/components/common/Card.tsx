import React from 'react';
import type { ReactNode } from 'react';
import './Card.css';

interface CardProps {
    children: ReactNode;
    title?: string;
    className?: string;
}

export const Card: React.FC<CardProps> = ({ children, title, className = '' }) => {
    return (
        <div className={`card ${className}`}>
            {title && <h3 className="card-title">{title}</h3>}
            <div className="card-content">{children}</div>
        </div>
    );
};
