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
}

export const BarcodeLabel = React.forwardRef<HTMLDivElement, BarcodeLabelProps>(
  ({ companyName, brand, model, barcode, price, currency = 'TL', specs, condition, batteryHealth, imei }, ref) => {
    return (
      <div
        ref={ref}
        className="barcode-print-container"
        style={{
          width: '50mm',
          padding: '2mm',
          backgroundColor: 'white',
          color: 'black',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'sans-serif',
          textAlign: 'center',
          border: '1px solid #eee'
        }}
      >
        <div style={{ fontSize: '9px', fontWeight: 'bold', marginBottom: '2px', opacity: 0.8 }}>
          {companyName}
        </div>
        <div style={{ fontSize: '11px', fontWeight: 'bold', lineHeight: '1.2' }}>
          {brand} {model}
        </div>
        
        {/* Device Details Row */}
        <div style={{ display: 'flex', gap: '4px', fontSize: '8px', marginTop: '1px', fontWeight: '500' }}>
          {condition && <span style={{ border: '0.5px solid black', padding: '0 2px', borderRadius: '2px' }}>{condition}</span>}
          {batteryHealth && <span>🔋 %{batteryHealth}</span>}
          {specs && <span style={{ fontStyle: 'italic' }}>{specs}</span>}
        </div>

        <div style={{ marginTop: '2px' }}>
          <Barcode
            value={barcode}
            width={1.1}
            height={35}
            fontSize={9}
            margin={0}
            background="transparent"
          />
        </div>
        {imei && (
          <div style={{ fontSize: '7px', fontWeight: 'bold', marginTop: '1px', letterSpacing: '0.5px' }}>
            IMEI: {imei}
          </div>
        )}
      </div>
    );
  }
);

BarcodeLabel.displayName = 'BarcodeLabel';
