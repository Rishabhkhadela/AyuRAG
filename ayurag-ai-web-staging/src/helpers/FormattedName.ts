export const formattedName = (val: string) => val
    ? val.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    : ""
