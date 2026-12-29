// Exercise the interval before React can render disabled controls.
export function submitTwice(form) {
  return form.evaluate((element) => {
    element.requestSubmit();
    element.requestSubmit();
  });
}
