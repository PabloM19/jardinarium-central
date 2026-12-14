import {Children, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {Check, ChevronDown} from 'lucide-react';

type Props = {
  value: string | number;
  onChange: (event: {target: {value: string}}) => void;
  children: ReactNode;
  className?: string;
  'aria-label': string;
};

function optionText(children: ReactNode): string {
  return Children.toArray(children).map(child => isValidElement<{children?: ReactNode}>(child)
    ? optionText(child.props.children) : String(child)).join('');
}

export function Dropdown({value,onChange,children,className='', 'aria-label':label}: Props) {
  const options=Children.toArray(children).flatMap(child => {
    if(!isValidElement<{value: string | number; children?: ReactNode; disabled?: boolean}>(child)) return [];
    return [{value:String(child.props.value), label:optionText(child.props.children), disabled:Boolean(child.props.disabled)}];
  });
  const selected=options.findIndex(option=>option.value===String(value));
  const [open,setOpen]=useState(false);
  const [active,setActive]=useState(Math.max(0,selected));
  const [position,setPosition]=useState<CSSProperties>({});
  const trigger=useRef<HTMLButtonElement>(null);
  const list=useRef<HTMLDivElement>(null);
  const search=useRef({text:'',at:0});
  const listId=useId();

  useLayoutEffect(()=>{
    if(!open)return;
    const place=()=>{
      const rect=trigger.current?.getBoundingClientRect();
      if(!rect)return;
      const width=Math.min(Math.max(rect.width,210),window.innerWidth-24);
      const below=window.innerHeight-rect.bottom-18;
      const above=rect.top-18;
      const upward=below<Math.min(options.length*43+12,240)&&above>below;
      const height=Math.min(286,Math.max(100,upward?above:below));
      setPosition({position:'fixed',left:Math.max(12,Math.min(rect.left,window.innerWidth-width-12)),width,maxHeight:height,
        ...(upward?{bottom:window.innerHeight-rect.top+6}:{top:rect.bottom+6})});
    };
    place();
    window.addEventListener('resize',place);
    window.addEventListener('scroll',place,true);
    return()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);};
  },[open,options.length]);
  useEffect(()=>{
    if(!open)return;
    const outside=(event:PointerEvent)=>{
      if(!trigger.current?.contains(event.target as Node)&&!list.current?.contains(event.target as Node))setOpen(false);
    };
    document.addEventListener('pointerdown',outside);
    return()=>document.removeEventListener('pointerdown',outside);
  },[open]);
  useEffect(()=>{
    if(open)list.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView?.({block:'nearest'});
  },[active,open]);

  const choose=(index:number)=>{
    const option=options[index];
    if(!option||option.disabled)return;
    onChange({target:{value:option.value}});
    setOpen(false);
    trigger.current?.focus({preventScroll:true});
  };
  const move=(direction:number)=>{
    let next=active;
    for(let i=0;i<options.length;i++){
      next=(next+direction+options.length)%options.length;
      if(!options[next].disabled){setActive(next);break;}
    }
  };
  const keyDown=(event:KeyboardEvent<HTMLButtonElement>)=>{
    if(['ArrowDown','ArrowUp'].includes(event.key)){
      event.preventDefault();
      if(!open){setActive(Math.max(0,selected));setOpen(true);}
      else move(event.key==='ArrowDown'?1:-1);
    }else if(event.key==='Home'||event.key==='End'){
      event.preventDefault();setOpen(true);setActive(event.key==='Home'?0:options.length-1);
    }else if(event.key==='Enter'||event.key===' '){
      event.preventDefault();
      if(open)choose(active);else{setActive(Math.max(0,selected));setOpen(true);}
    }else if(event.key==='Escape'){event.preventDefault();setOpen(false);}
    else if(event.key==='Tab')setOpen(false);
    else if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
      const now=Date.now();
      search.current={text:(now-search.current.at<650?search.current.text:'')+event.key.toLocaleLowerCase('es'),at:now};
      const found=options.findIndex(option=>!option.disabled&&option.label.toLocaleLowerCase('es').startsWith(search.current.text));
      if(found>=0){setActive(found);if(!open)onChange({target:{value:options[found].value}});}
    }
  };

  return <div className={'custom-dropdown '+className}>
    <button ref={trigger} type="button" className="dropdown-trigger" role="combobox" aria-label={label}
      aria-haspopup="listbox" aria-expanded={open} aria-controls={open?listId:undefined}
      aria-activedescendant={open?listId+'-'+active:undefined}
      onKeyDown={keyDown} onClick={()=>{setActive(Math.max(0,selected));setOpen(previous=>!previous);}}>
      <span>{options[selected]?.label??'Seleccionar'}</span><ChevronDown size={16} aria-hidden="true"/>
    </button>
    {open&&createPortal(<div ref={list} id={listId} className="dropdown-menu" style={position} role="listbox" aria-label={label}>
      {options.map((option,index)=><button type="button" key={option.value} id={listId+'-'+index}
        className="dropdown-option" role="option" tabIndex={-1} aria-selected={index===selected}
        disabled={option.disabled} data-active={index===active}
        onPointerMove={()=>setActive(index)} onPointerDown={event=>event.preventDefault()}
        onClick={()=>choose(index)}><span>{option.label}</span>{index===selected&&<Check size={15} aria-hidden="true"/>}</button>)}
    </div>,document.body)}
  </div>;
}
