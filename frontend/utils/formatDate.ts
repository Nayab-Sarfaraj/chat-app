import dayjs from "dayjs"
import relativeTime from 'dayjs/plugin/relativeTime';
type dateType=Date|string
dayjs.extend(relativeTime)
export const formatDate=(date:dateType)=>{

return dayjs(date).fromNow()
}