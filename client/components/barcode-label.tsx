'use client';

import React from 'react';
import Barcode from 'react-barcode';

interface BarcodeLabelProps {
  companyName: string;
  brand: string;
  model: string;
  barcode: string;
  price?: string | number;
  currency?: string;
  specs?: string;
  condition?: string;
  batteryHealth?: number | string;
  imei?: string;
  capacity?: string;
  warranty?: string;
}

export const BarcodeLabel = React.forwardRef<HTMLDivElement, BarcodeLabelProps>(
  ({ companyName, brand, model, barcode, price, currency = 'TL', specs, condition, batteryHealth, imei, capacity, warranty }, ref) => {
    return (
      <div
        ref={ref}
        className="barcode-print-container"
        style={{
          width: '40mm',
          padding: '1mm',
          backgroundColor: 'white',
          color: 'black',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          fontFamily: 'sans-serif',
          textAlign: 'center',
          minHeight: '25mm'
        }}
      >
        <div style={{ fontSize: '8px', fontWeight: 'bold', marginBottom: '2px', opacity: 0.7 }}>
          {companyName}
        </div>
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2px' }}>
          <div style={{ fontSize: '10px', fontWeight: 'bold', lineHeight: '1' }}>
            {brand} {model} {capacity && <span>({capacity})</span>}
          </div>
          
          <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap', justifyContent: 'center', fontSize: '7px', fontWeight: '600' }}>
            {condition && <span style={{ border: '0.5px solid black', padding: '0 2px' }}>{condition}</span>}
            {batteryHealth && <span>🔋%{batteryHealth}</span>}
            {warranty && <span style={{ border: '0.5px solid black', padding: '0 2px' }}>🛡️{warranty}</span>}
          </div>
          
          {specs && <div style={{ fontSize: '7px', fontStyle: 'italic', marginTop: '1px' }}>{specs}</div>}
        </div>

        <div style={{ margin: '2px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Barcode
            value={barcode}
            width={1.0}
            height={35}
            fontSize={8}
            margin={0}
            displayValue={false}
            background="transparent"
          />
          <div style={{ fontSize: '9px', fontWeight: 'bold', marginTop: '2px', letterSpacing: '0.8px' }}>
            {imei || barcode}
          </div>
        </div>
      </div>
    );
  }
);

BarcodeLabel.displayName = 'BarcodeLabel';
