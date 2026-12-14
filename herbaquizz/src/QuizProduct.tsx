import {useId, useState} from 'react';
import {Modal} from './Modal';
import type {BerroaProduct} from './berroa-results';
import {careIcons, plantCare} from '../../js/collect-care.js';
import './quiz-product.css';

const money = new Intl.NumberFormat('es-ES', {style: 'currency', currency: 'EUR'});

export function productPhoto(file: string) {
  return `/assets/collect/${file}`;
}

export function formatProductPrice(price: number) {
  return money.format(price);
}

function sizeLabel(size: number | string) {
  return /^\d+$/.test(String(size)) ? `Ø ${size} cm` : String(size);
}

type CartDetail = {
  id: string;
  size: string | undefined;
  color: string | undefined;
  qty: number;
  result?: {ok: boolean; error?: string};
};

export function QuizProduct({product, onClose, onAdded}: {
  product: BerroaProduct;
  onClose: () => void;
  onAdded: () => void;
}) {
  const tipsId = useId().replace(/:/g, '');
  const [size, setSize] = useState<string | undefined>(product.sizes?.length ? String(product.sizes[0]) : undefined);
  const [color, setColor] = useState<string | undefined>(product.colors?.[0]);
  const [photoFile, setPhotoFile] = useState(product.image);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const available = product.stock !== false;
  const tips = (plantCare[product.id] ?? []).flatMap(([label, text]) => {
    const icon = careIcons[label];
    return icon ? [{label, text, icon}] : [];
  }).slice(0, 4);
  const chooseColor = (next: string, index: number) => {
    setColor(next);
    const file = product.colorImages?.[index];
    if (file) setPhotoFile(file);
    setError('');
  };
  const add = () => {
    const detail: CartDetail = {id: product.id, size, color, qty};
    document.dispatchEvent(new CustomEvent('berroa:cart-add', {detail}));
    if (detail.result?.ok) {
      onAdded();
      return;
    }
    setError(detail.result?.error || 'No se ha podido añadir al carrito.');
  };

  return <Modal title={product.name} onClose={onClose} className="quiz-product">
    <div className="quiz-product-body">
      <img className="quiz-product-photo" src={productPhoto(photoFile)} alt={product.name}/>
      <p className="quiz-product-price">{formatProductPrice(product.price)}</p>
      {product.description && <p className="quiz-product-description">{product.description}</p>}
      {!!tips.length && <ul className="cc-care">
        {tips.map((tip, index) => {
          const id = `${tipsId}-care-${index}`;
          return <li key={tip.label}>
            <button type="button" className="cc-care-icon" aria-expanded="false" aria-label={tip.label} aria-describedby={id}>
              <img src={productPhoto(tip.icon)} alt=""/>
            </button>
            <span className="cc-care-tip" id={id} role="tooltip" hidden><strong>{tip.label}.</strong> {tip.text}</span>
          </li>;
        })}
      </ul>}
      {available
        ? <p className="quiz-product-collect">Click & Collect disponible</p>
        : <p className="quiz-product-stock" role="status">Agotado temporalmente</p>}
      {!!product.sizes?.length && <fieldset className="cc-options">
        <legend>Dimensiones de la maceta</legend>
        <div>{product.sizes.map(option => {
          const value = String(option);
          return <button type="button" key={value} aria-pressed={size === value} onClick={() => {setSize(value); setError('');}}>{sizeLabel(option)}</button>;
        })}</div>
      </fieldset>}
      {!!product.colors?.length && <fieldset className="cc-options cc-colors">
        <legend>Color</legend>
        <div>{product.colors.map((option, index) => <button type="button" key={option} aria-pressed={color === option} onClick={() => chooseColor(option, index)}>
          {product.colorImages?.[index] && <img src={productPhoto(product.colorImages[index])} alt=""/>}
          <span>{option}</span>
        </button>)}</div>
      </fieldset>}
      {available && <>
        {error && <p className="quiz-error" role="alert">{error}</p>}
        <div className="quiz-product-buy">
          <div className="cc-quantity">
            <button type="button" aria-label="Reducir cantidad" onClick={() => setQty(value => Math.max(1, value - 1))}>−</button>
            <input aria-label="Unidades para añadir al carrito" type="number" min={1} max={99} value={qty} onChange={event => {
              const next = Math.floor(Number(event.target.value));
              if (Number.isFinite(next)) setQty(Math.max(1, Math.min(99, next)));
            }}/>
            <button type="button" aria-label="Aumentar cantidad" onClick={() => setQty(value => Math.min(99, value + 1))}>+</button>
          </div>
          <button type="button" className="quiz-result-collect" onClick={add}>Añadir al carrito</button>
        </div>
      </>}
      <a className="quiz-result-link" href={`/?cc=producto&producto=${encodeURIComponent(product.id)}`} onClick={event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
        event.currentTarget.closest('dialog')?.close();
        onClose();
      }}>Ver ficha</a>
    </div>
  </Modal>;
}
