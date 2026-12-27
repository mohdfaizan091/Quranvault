"use client";
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import { usePathname } from 'next/navigation';
const links: Array<[string, string]> = [['/', 'Dashboard'], ['/journal', 'Journal'], ['/add', 'Add verse'], ['/themes', 'Themes'], ['/reading', 'Reading'], ['/speech', 'Speech']];
export default function AppShell({ children }: { children: React.ReactNode }) { const path = usePathname(); return <div className="app-shell"><aside><Link className="brand" href="/">Quran<span>Vault</span></Link><p className="eyebrow">Personal study space</p><nav>{links.map(([href, label]) => <Link className={path === href ? 'active' : ''} href={href} key={href}>{label}</Link>)}</nav><div className="account"><UserButton /> <span>Your private notes</span></div></aside><main>{children}</main></div>; }
