"use client";

import { type RefObject, useEffect } from "react";

export function useClickOutside(
	ref: RefObject<HTMLElement | null>,
	onOutsideClick: () => void,
) {
	useEffect(() => {
		function handleMouseDown(event: MouseEvent) {
			if (ref.current && !ref.current.contains(event.target as Node)) {
				onOutsideClick();
			}
		}

		document.addEventListener("mousedown", handleMouseDown);
		return () => document.removeEventListener("mousedown", handleMouseDown);
	}, [ref, onOutsideClick]);
}
